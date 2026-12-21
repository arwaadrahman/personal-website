// Coursework card backgrounds: the planned blueprint and the in-progress yellow,
// with text that keeps WCAG AA contrast in both themes.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { startSite } from "./harness.js";

// WCAG relative luminance and contrast, from computed rgb()/rgba() strings.
const CONTRAST_HELPERS = `
    const parse = (c) => c.match(/[\\d.]+/g).map(Number);
    const lum = ([r, g, b]) => {
        const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const blend = (top, bottom) => { const a = top[3] ?? 1; return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)); };
`;

describe("coursework backgrounds", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    // One card of each status: the real ones, plus an in-progress sample (none exist yet).
    const cards = `(() => {
        const list = document.querySelector(".courseList");
        if (!document.querySelector(".coursePill.course-in-progress")) {
            const sample = document.createElement("div");
            sample.className = "coursePill course-in-progress";
            sample.innerHTML = '<strong>TEST 100</strong><span>A sample in-progress course</span>';
            list.append(sample);
        }
        const pick = (status) => document.querySelector(".coursePill.course-" + status);
        return { completed: pick("completed"), planned: pick("planned"), progress: pick("in-progress") };
    })()`;

    for (const theme of ["light", "dark"]) {
        test(`planned is a subtle blueprint, in progress is flat yellow, and text meets AA in the ${theme} theme`, async () => {
            await page.emulate({ "prefers-color-scheme": theme });
            await page.desktop(1440, 900);
            await page.goto("/coursework");

            const view = await page.eval(`(() => {
                ${CONTRAST_HELPERS}
                const found = ${cards};
                const read = (card) => {
                    const s = getComputedStyle(card);
                    const bg = parse(s.backgroundColor);
                    const lines = s.backgroundImage.includes("gradient") ? parse(s.backgroundImage.match(/rgba?\\([^)]*\\)/)[0]) : null;
                    // Text may sit over a grid line, so check the darkest and the lightest case.
                    const grounds = [bg, ...(lines ? [blend(lines, bg)] : [])];
                    const texts = [...card.querySelectorAll("strong, span:not(.tag):not(.tagDot)")].map((el) => ({ el: el.textContent, color: parse(getComputedStyle(el).color) }));
                    return {
                        image: s.backgroundImage,
                        color: s.backgroundColor,
                        size: s.backgroundSize,
                        lineAlpha: lines ? lines[3] : null,
                        worst: Math.min(...texts.flatMap((t) => grounds.map((g) => ratio(t.color, g)))),
                        texts: texts.length,
                    };
                };
                return { completed: read(found.completed), planned: read(found.planned), progress: read(found.progress) };
            })()`);

            assert.equal(view.completed.image, "none", "completed cards stay plain");
            assert.match(view.planned.image, /^linear-gradient.*linear-gradient/, "planned has the blueprint grid");
            assert.equal(view.planned.size, "12px 12px");
            assert.ok(view.planned.lineAlpha > 0 && view.planned.lineAlpha <= 0.25, `the grid is subtle (alpha ${view.planned.lineAlpha})`);
            assert.equal(view.progress.image, "none", "in progress is flat");
            assert.equal(view.progress.color, "rgb(255, 212, 81)");
            for (const status of ["planned", "progress"]) {
                assert.ok(view[status].texts >= 2, `${status}: no text found`);
                assert.ok(view[status].worst >= 4.5, `${status}: contrast ${view[status].worst.toFixed(2)} is below 4.5`);
            }
        });
    }
});
