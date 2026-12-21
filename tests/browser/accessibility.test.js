import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";

import { IS_VISIBLE, startSite } from "./harness.js";

const ROUTES = ["/", "/about", "/coursework", "/projects", "/projects/ion-os", "/learning"];

// [label, page, text selector, background selector, element to hover, minimum ratio]
const CONTRAST = [
    ["About name on teal", "/", ".aboutMainLink h1", ".aboutTile", ".aboutTile", 3],
    ["About kicker on teal", "/", ".aboutTile .tileKicker", ".aboutTile", ".aboutTile"],
    ["highlight label", "/", ".highlightTile .tag--accent", ".highlightTile .tag--accent", ".highlightTile"],
    ["highlight tag", "/", ".highlightTile .tagList .tag", ".highlightTile .tagList .tag", ".highlightTile"],
    ["status tag on the tile", "/", ".highlightTile .tag--progress", ".highlightTile .tag--progress", ".highlightTile"],
    ["See more button", "/", ".tileCTA", ".tileCTA", ".highlightTile"],
    ["In rotation tag", "/", ".aboutBadge", ".aboutBadge"],
    ["In rotation tag hovered", "/", ".aboutBadge", ".aboutBadge", ".aboutTile"],
    ["rotation panel tag", "/", ".rotationPanel .tag", ".rotationPanel .rotationButton", ".aboutTile"],
    ["accent tag", "/projects", ".tag--accent", ".tag--accent"],
    ["in-progress tag", "/learning", ".tag--progress", ".tag--progress"],
    ["planned tag", "/coursework", ".tag--planned", ".tag--planned"],
    ["complete tag", "/coursework", ".tag--complete", ".tag--complete"],
    ["neutral tag", "/projects", ".tagList .tag--neutral", ".tagList .tag--neutral"],
    ["nav hover", "/", ".mainNav a", ".mainNav a", ".mainNav a"],
    ["completed course code", "/coursework", ".course-completed strong", ".course-completed"],
    ["snapshot label", "/about", ".aboutSnapshotGrid span", ".aboutSnapshotGrid div"],
    ["rotation card label", "/about", ".aboutRotationCard .tag", ".aboutRotationCard .tag"],
    ["page button", "/projects/policy-analysis", ".pageButton", ".pageButton"],
    ["architecture technology label", "/projects/ion-os", ".archTech", ".archLayer"],
    ["learning detail label", "/learning", ".learningCard dt", ".learningCard"],
];

describe("accessibility", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
        await page.send("DOM.enable");
        await page.send("CSS.enable");
    });
    after(() => site?.close());

    beforeEach(async () => {
        await page.desktop();
        await page.emulate({ "prefers-color-scheme": "light", "prefers-reduced-motion": "no-preference" });
        await page.move(5, 700);
    });

    for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]]) {
        test(`at ${width}px every keyboard stop is visible with a focus ring`, async () => {
            // Reduced motion removes transitions, so state can be read straight away.
            await page.emulate({ "prefers-reduced-motion": "reduce" });
            await page.desktop(width, height);

            for (const route of ROUTES) {
                await page.goto(route);
                const seen = new Set();

                for (let i = 0; i < 60; i++) {
                    await page.key("Tab");
                    const stop = await page.eval(`(() => {
                        const el = document.activeElement;
                        if (!el || el === document.body) return null;
                        const style = getComputedStyle(el);
                        return {
                            id: (el.getAttribute("aria-label") || el.textContent.trim()) + "|" + el.className,
                            visible: (${IS_VISIBLE})(el),
                            outline: style.outlineStyle + " " + style.outlineWidth,
                        };
                    })()`);

                    if (!stop || seen.has(stop.id)) break;
                    seen.add(stop.id);
                    assert.ok(stop.visible, `${route}: ${stop.id} is hidden while focused`);
                    assert.equal(stop.outline, "solid 3px", `${route}: ${stop.id}`);
                }

                assert.ok(seen.size > 2, `${route}: only ${seen.size} keyboard stops`);
            }
        });
    }

    test("content shown on hover is also shown on keyboard focus", async () => {
        await page.goto("/");
        assert.equal(await page.visible(".rotationPanel"), false);
        assert.equal(await page.visible(".highlightReveal p"), false);

        await page.eval(`document.querySelector(".aboutMainLink").focus({ focusVisible: true })`);
        await page.sleep(500);
        assert.ok(await page.visible(".rotationPanel"));

        await page.goto("/");
        for (let i = 0; i < 20; i++) {
            await page.key("Tab");
            if (await page.eval(`document.activeElement.classList.contains("highlightTile")`)) break;
        }
        await page.sleep(500);
        assert.ok(await page.visible(".highlightReveal p"));
        assert.ok(await page.visible(".tileCTA"));
    });

    for (const [width, height] of [[1366, 1024], [1024, 768]]) {
        test(`touch at ${width}px: hover content is shown and there is no custom cursor`, async () => {
            await page.touch(width, height);
            await page.goto("/");

            for (const selector of [".rotationPanel", ".highlightReveal p"]) {
                await page.eval(
                    `document.querySelector("${selector}").scrollIntoView({ block: "center", behavior: "instant" })`
                );
                assert.ok(await page.visible(selector), selector);
            }

            assert.equal(await page.eval(`!!document.querySelector(".cursorRing")`), false);
        });
    }

    test("the custom cursor appears only after the mouse moves", async () => {
        await page.goto("/about");
        assert.equal(await page.eval(`!!document.querySelector(".cursorRing")`), false);
        await page.move(300, 400);
        await page.sleep(100);
        assert.equal(await page.eval(`!!document.querySelector(".cursorRing")`), true);
    });

    test("reduced motion stops animations and transitions", async () => {
        const motion = () =>
            page.eval(`({
                bubble: getComputedStyle(document.querySelector(".gradientBubble")).animationName,
                ribbon: getComputedStyle(document.querySelector(".softRibbon")).animationName,
                grid: getComputedStyle(document.querySelector(".appShell"), "::before").animationName,
                streak: getComputedStyle(document.querySelector(".shootingStreak")).display,
                transition: parseFloat(getComputedStyle(document.querySelector(".homeTile")).transitionDuration),
            })`);

        await page.goto("/");
        assert.equal((await motion()).bubble, "bubbleFloat");
        assert.equal((await motion()).streak, "block");

        await page.emulate({ "prefers-reduced-motion": "reduce" });
        await page.goto("/");
        const { transition, ...rest } = await motion();
        assert.deepEqual(rest, { bubble: "none", ribbon: "none", grid: "none", streak: "none" });
        assert.ok(transition < 0.001);
    });

    for (const theme of ["light", "dark"]) {
        test(`text contrast meets WCAG AA in the ${theme} theme`, async () => {
            await page.emulate({ "prefers-color-scheme": theme, "prefers-reduced-motion": "reduce" });

            const checks = [...CONTRAST];
            if (theme === "dark") checks.push(["active theme button", "/", ".modeButton", ".modeButton"]);

            for (const [label, route, text, background, hover, minimum = 4.5] of checks) {
                await page.goto(route);

                if (hover) {
                    const { root } = await page.send("DOM.getDocument", { depth: -1 });
                    const { nodeId } = await page.send("DOM.querySelector", { nodeId: root.nodeId, selector: hover });
                    await page.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] });
                    await page.sleep(100);
                }

                const ratio = await page.eval(`(() => {
                    // Chrome reports color-mix() and similar as color(srgb ...), so let a canvas resolve every colour.
                    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
                    const rgba = (color) => {
                        canvas.clearRect(0, 0, 1, 1);
                        canvas.fillStyle = "#000";
                        canvas.fillStyle = color;
                        canvas.fillRect(0, 0, 1, 1);
                        const d = canvas.getImageData(0, 0, 1, 1).data;
                        return [d[0], d[1], d[2], d[3] / 255];
                    };
                    const luminance = (rgb) => rgb.slice(0, 3)
                        .map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
                        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
                    const text = document.querySelector('${text}');

                    // The surface is every translucent layer from the element up to the first opaque one.
                    const layers = [];
                    for (let el = document.querySelector('${background}'); el; el = el.parentElement) {
                        const c = rgba(getComputedStyle(el).backgroundColor);
                        if (c[3] > 0) layers.push(c);
                        if (c[3] === 1) break;
                    }
                    if (!layers.length || layers[layers.length - 1][3] < 1) throw new Error("no opaque surface behind ${text}");
                    const surface = layers.reduceRight((below, above) => [0, 1, 2].map((i) => above[i] * above[3] + below[i] * (1 - above[3])));

                    const a = luminance(rgba(getComputedStyle(text).color));
                    const b = luminance(surface);
                    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
                })()`);

                assert.ok(ratio >= minimum, `${label}: ${ratio.toFixed(2)}:1, needs ${minimum}:1`);
            }
        });
    }

    test("the fixed header does not cover page content on load", async () => {
        for (const width of [901, 1024, 1080, 1200, 1440]) {
            await page.desktop(width, 768);

            for (const route of ROUTES) {
                await page.goto(route);
                const gap = await page.eval(`(() => {
                    const header = document.querySelector("header").getBoundingClientRect();
                    const first = document.querySelector("main :is(.homeTile, .pagePanel, section, article)");
                    return Math.round(first.getBoundingClientRect().top - header.bottom);
                })()`);

                assert.ok(gap >= 0, `${route} at ${width}px: header overlaps content by ${-gap}px`);
            }
        }
    });

    test("homepage sections start below the dashboard tiles", async () => {
        for (const [width, height] of [[1440, 900], [1280, 620], [1024, 768], [390, 844]]) {
            await page.desktop(width, height);
            await page.goto("/");

            const layout = await page.eval(`(() => {
                const bottom = Math.max(...[...document.querySelectorAll(".homeTile")].map((t) => t.getBoundingClientRect().bottom));
                return {
                    gap: document.querySelector(".homeMore").getBoundingClientRect().top - bottom,
                    sideways: document.documentElement.scrollWidth - innerWidth,
                };
            })()`);

            assert.ok(layout.gap >= 0, `${width}x${height}: sections overlap the tiles by ${-layout.gap}px`);
            assert.ok(layout.sideways <= 0, `${width}x${height}: page scrolls sideways`);
        }
    });

    test("no page scrolls sideways or lets the header cover it at any width", async () => {
        for (const width of [390, 768, 901, 1024, 1081, 1180, 1440]) {
            await page.desktop(width, 800);

            for (const route of ROUTES) {
                await page.goto(route);
                const result = await page.eval(`(() => {
                    const header = document.querySelector(".header");
                    const items = [...header.querySelectorAll(".namePlate, .mainNav > a, .navDropdown > button, .actionButton, .mobileMenuButton, .mobileHomeButton")]
                        .filter((el) => el.offsetParent !== null).map((el) => el.getBoundingClientRect());
                    const overlaps = items.some((a, i) => items.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
                    return { sideways: document.documentElement.scrollWidth - innerWidth, overlaps };
                })()`);

                assert.ok(result.sideways <= 0, `${route} at ${width}px scrolls sideways by ${result.sideways}px`);
                assert.equal(result.overlaps, false, `${route} at ${width}px: header controls overlap`);
            }
        }
    });

    test("wrapped tags and diagram side boxes do not collide or spill out", async () => {
        for (const width of [390, 1440]) {
            await page.desktop(width, 800);

            for (const route of ["/projects", "/projects/ion-os", "/projects/personal-website"]) {
                await page.goto(route);
                const problems = await page.eval(`(() => {
                    const tags = [...document.querySelectorAll("ul.tagList .tag")].map((el) => el.parentElement.getBoundingClientRect());
                    const spans = [...document.querySelectorAll("ul.tagList .tag")].map((el) => el.getBoundingClientRect());
                    const uncontained = spans.filter((s, i) => s.top < tags[i].top - 1 || s.bottom > tags[i].bottom + 1).length;
                    const outside = [...document.querySelectorAll(".archExternal li")]
                        .filter((el) => el.getBoundingClientRect().left - el.closest(".archRow").getBoundingClientRect().left < 20).length;
                    return { uncontained, outside };
                })()`);

                assert.deepEqual(problems, { uncontained: 0, outside: 0 }, `${route} at ${width}px`);
            }
        }
    });

    test("About images declare their real size and the layout does not shift", async () => {
        await page.goto("/about");
        await page.eval(`Promise.all([...document.images].map((image) => {
            image.loading = "eager";
            return image.decode();
        }))`);

        const images = await page.eval(`[...document.images].map((image) => ({
            src: image.getAttribute("src"),
            declared: image.getAttribute("width") + "x" + image.getAttribute("height"),
            natural: image.naturalWidth + "x" + image.naturalHeight,
        }))`);

        assert.ok(images.length > 0);
        for (const image of images) assert.equal(image.declared, image.natural, image.src);

        const shift = await page.eval(`new Promise((done) => {
            let total = 0;
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) total += entry.value;
            }).observe({ type: "layout-shift", buffered: true });
            setTimeout(() => done(total), 600);
        })`);

        assert.ok(shift < 0.05, `cumulative layout shift ${shift}`);
    });
});
