import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { startSite } from "./harness.js";

const WIDTHS = [320, 360, 390, 768, 900, 901, 960, 1024, 1080, 1081, 1280, 1440, 1920];
const PAGES = ["/", "/about", "/projects", "/projects/ion-os", "/coursework", "/learning"];

describe("shared layout", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("the header, homepage and sections share the same outer edges and never overflow", async () => {
        for (const width of WIDTHS) {
            await page.desktop(width, 800);

            for (const path of PAGES) {
                await page.goto(path);
                const result = await page.eval(`(() => {
                    const edge = (selector) => {
                        const el = document.querySelector(selector);
                        if (!el) return null;
                        const box = el.getBoundingClientRect();
                        return [Math.round(box.left), Math.round(box.right)];
                    };
                    const doc = document.documentElement;
                    const header = document.querySelector(".header").getBoundingClientRect();
                    const spill = [...document.querySelector(".header").children].filter((child) => {
                        const box = child.getBoundingClientRect();
                        return box.width > 0 && (box.right > header.right + 1 || box.left < header.left - 1);
                    }).map((child) => child.className);
                    return {
                        overflow: doc.scrollWidth - doc.clientWidth,
                        header: edge(".header"),
                        main: edge(".homeTiles") ?? edge(".pagePanel") ?? edge(".projectFrame"),
                        more: edge(".homeMore"),
                        spill,
                    };
                })()`);

                const where = `${path} at ${width}px`;
                assert.equal(result.overflow, 0, `${where}: horizontal overflow`);
                assert.deepEqual(result.spill, [], `${where}: header content spills`);
                assert.deepEqual(result.header, result.main, `${where}: header and content edges`);
                if (result.more) assert.deepEqual(result.more, result.main, `${where}: sections edges`);
            }
        }
    });

    test("the badges never overlap or clip and keep their text", async () => {
        for (const width of [320, 360, 390, 768, 1024, 1440]) {
            await page.desktop(width, 800);
            await page.goto("/");
            const result = await page.eval(`(() => {
                const flagship = document.querySelector(".weeklyHighlightLabel");
                const status = document.querySelector(".projectMiniStatus");
                const tile = document.querySelector(".highlightTile").getBoundingClientRect();
                const a = flagship.getBoundingClientRect();
                const b = status.getBoundingClientRect();
                const apart = a.right <= b.left + 0.5 || b.right <= a.left + 0.5 ||
                    a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5;
                const inside = [a, b].every((box) => box.left >= tile.left && box.right <= tile.right);
                const unclipped = [flagship, status].every((el) => el.scrollWidth <= el.clientWidth + 1);
                return { apart, inside, unclipped, flagship: flagship.textContent, status: status.textContent,
                    dot: status.querySelector(".statusDot")?.getAttribute("aria-hidden") };
            })()`);

            assert.ok(result.apart, `badges overlap at ${width}px`);
            assert.ok(result.inside, `badge outside the tile at ${width}px`);
            assert.ok(result.unclipped, `badge text clipped at ${width}px`);
            assert.equal(result.flagship, "Flagship");
            assert.match(result.status, /\S/);
            assert.equal(result.dot, "true");
        }
    });

    test("the mobile menu button is a three-line icon with an accessible name", async () => {
        await page.desktop(390, 844);
        await page.goto("/");
        const button = await page.eval(`(() => {
            const el = document.querySelector(".mobileMenuButton");
            return { lines: el.querySelectorAll(".hamburger > span").length, text: el.textContent.trim(),
                label: el.getAttribute("aria-label"), controls: el.getAttribute("aria-controls") };
        })()`);

        assert.deepEqual(button, {
            lines: 3,
            text: "",
            label: "Open navigation menu",
            controls: "main-navigation",
        });
    });

    test("navigation has no outline of its own and marks the current page", async () => {
        await page.desktop(1280, 800);
        await page.goto("/coursework");
        const result = await page.eval(`(() => {
            const width = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).borderTopWidth);
            return {
                header: width(".header"),
                link: width(".mainNav a"),
                current: document.querySelector('.mainNav a[href="/coursework"]').getAttribute("aria-current"),
            };
        })()`);

        assert.deepEqual(result, { header: 0, link: 0, current: "page" });
    });
});

describe("custom cursor", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("is a small dot and ring that replace the arrow once the mouse moves", async () => {
        await page.desktop(1280, 800);
        await page.goto("/about");
        assert.equal(await page.eval(`document.documentElement.classList.contains("hasCustomCursor")`), false);

        await page.move(300, 400);
        await page.sleep(100);
        const result = await page.eval(`(() => {
            const dot = document.querySelector(".cursorDot").getBoundingClientRect();
            const ring = document.querySelector(".cursorRing").getBoundingClientRect();
            return {
                dot: Math.round(dot.width), ring: Math.round(ring.width),
                centre: [Math.round(ring.left + ring.width / 2), Math.round(ring.top + ring.height / 2)],
                hidden: getComputedStyle(document.body).cursor,
                live: document.documentElement.classList.contains("hasCustomCursor"),
            };
        })()`);

        assert.ok(result.dot >= 5 && result.dot <= 6, "dot is 5-6px");
        assert.ok(result.ring >= 18 && result.ring <= 24, "ring is 18-24px");
        assert.deepEqual(result.centre, [300, 400]);
        assert.equal(result.hidden, "none");
        assert.ok(result.live);
    });

    test("never replaces the native cursor for touch", async () => {
        await page.touch(1024, 768);
        await page.goto("/about");
        assert.equal(await page.eval(`document.documentElement.classList.contains("hasCustomCursor")`), false);
        assert.notEqual(await page.eval(`getComputedStyle(document.body).cursor`), "none");
        await page.desktop();
    });
});
