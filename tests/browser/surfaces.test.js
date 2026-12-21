// Flat surfaces: no decorative streaks, ribbons, bubbles, line grids or moving
// backgrounds, and one very subtle gradient per page. The only patterned or
// coloured card fills are the planned-course blueprint and the in-progress yellow.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { startSite } from "./harness.js";

const ROUTES = ["/", "/about", "/projects", "/projects/ion-os", "/projects/roome", "/coursework", "/learning"];

// Elements and pseudo-elements that may carry a gradient.
const ALLOWED_GRADIENTS = [".appShell", ".header::before", ".coursePill.course-planned"];

describe("flat surfaces", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("no streaks, ribbons, bubbles or moving backgrounds, in either theme", async () => {
        for (const theme of ["light", "dark"]) {
            await page.emulate({ "prefers-color-scheme": theme, "prefers-reduced-motion": "no-preference" });
            await page.desktop(1440, 900);

            for (const route of ROUTES) {
                await page.goto(route);
                await page.sleep(200);
                const view = await page.eval(`(() => {
                    const shell = document.querySelector(".appShell");
                    const before = getComputedStyle(shell, "::before");
                    return {
                        decorations: document.querySelectorAll(".backgroundFX, .gradientBubble, .softRibbon, .shootingStreak").length,
                        gridContent: before.content,
                        gridImage: before.backgroundImage,
                        endless: document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === Infinity).length,
                        heroStreaks: [...document.querySelectorAll(".homeTile")].map((tile) => {
                            const s = getComputedStyle(tile, "::before");
                            return s.content + "|" + s.backgroundImage;
                        }),
                    };
                })()`);

                const where = `${route} (${theme})`;
                assert.equal(view.decorations, 0, `${where}: decorative elements remain`);
                assert.ok(["none", "normal"].includes(view.gridContent), `${where}: the line grid remains`);
                assert.equal(view.gridImage, "none", `${where}: the line grid remains`);
                assert.equal(view.endless, 0, `${where}: something animates forever`);
                for (const hero of view.heroStreaks) assert.match(hero, /^(none|normal)\|none$/, `${where}: hero streaks remain`);
            }
        }
    });

    test("each page has one subtle gradient, and no other gradient but the blueprint and the header scrim", async () => {
        for (const theme of ["light", "dark"]) {
            await page.emulate({ "prefers-color-scheme": theme });
            await page.desktop(1440, 900);

            for (const route of ROUTES) {
                await page.goto(route);
                const view = await page.eval(`(() => {
                    const name = (el) => (el.matches(".appShell") ? ".appShell" : "." + [...el.classList].join("."));
                    const found = [];
                    for (const el of document.querySelectorAll(".appShell, .appShell *")) {
                        for (const pseudo of [null, "::before", "::after"]) {
                            const image = getComputedStyle(el, pseudo).backgroundImage;
                            if (image.includes("gradient(")) found.push({ at: name(el) + (pseudo ?? ""), count: image.split("gradient(").length - 1, image });
                        }
                    }
                    return found;
                })()`);

                const where = `${route} (${theme})`;
                for (const item of view) {
                    assert.ok(ALLOWED_GRADIENTS.some((allowed) => item.at.includes(allowed)), `${where}: unexpected gradient on ${item.at}`);
                }
                const shell = view.find((item) => item.at === ".appShell");
                assert.ok(shell, `${where}: the page background has no gradient`);
                assert.equal(shell.count, 1, `${where}: more than one gradient in the page background`);
                assert.match(shell.image, /^linear-gradient/, `${where}: the page gradient is not a plain linear one`);
            }
        }
    });

    test("heroes, project frames and cards use flat surfaces", async () => {
        await page.emulate({ "prefers-color-scheme": "light" });
        await page.desktop(1440, 900);
        await page.goto("/projects/ion-os");
        const frame = await page.eval(`(() => {
            const s = getComputedStyle(document.querySelector(".projectFrame"));
            return { image: s.backgroundImage, color: s.backgroundColor };
        })()`);
        assert.equal(frame.image, "none", "the in-progress project frame has no stripes");
        assert.equal(frame.color, "rgb(255, 212, 81)");
    });
});
