// The status dot is a small round marker inside a tag. A generic `span` rule once
// stretched it into a large rounded block on project pages, so this checks every
// dot on every page, at a phone and a desktop width, in both themes.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { projects } from "../../src/content/index.js";
import { startSite } from "./harness.js";

const ROUTES = [
    "/",
    "/about",
    "/projects",
    "/coursework",
    "/learning",
    ...projects.map((project) => `/projects/${project.slug}`),
];

describe("status dots", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("every dot is the same small round marker inside a tag, on every page", async () => {
        const seen = new Set();
        const byRoute = {};

        for (const theme of ["light", "dark"]) {
            await page.emulate({ "prefers-color-scheme": theme });
            for (const width of [390, 1280]) {
                await page.desktop(width, 900);
                for (const route of ROUTES) {
                    await page.goto(route);
                    const dots = await page.eval(`[...document.querySelectorAll(".tagDot")].map((dot) => {
                        const box = dot.getBoundingClientRect();
                        const s = getComputedStyle(dot);
                        return {
                            hidden: box.width === 0 && box.height === 0,
                            size: Math.round(box.width * 10) / 10 + "x" + Math.round(box.height * 10) / 10,
                            radius: s.borderTopLeftRadius,
                            padding: s.paddingTop + " " + s.paddingRight,
                            border: s.borderTopWidth,
                            inTag: !!dot.parentElement.closest(".tag"),
                            blank: dot.textContent.trim() === "",
                        };
                    })`);

                    byRoute[route] = (byRoute[route] ?? 0) + dots.length;
                    for (const dot of dots.filter((d) => !d.hidden)) {
                        seen.add(`${dot.size}|${dot.radius}|${dot.padding}|${dot.border}`);
                        assert.ok(dot.inTag && dot.blank, `${route}: a dot outside a tag or with content`);
                    }
                }
            }
        }

        assert.deepEqual([...seen], ["8x8|50%|0px 0px|0px"], `dots differ: ${[...seen].join(" / ")}`);
        for (const route of ["/", "/projects", "/coursework", "/learning"]) {
            assert.ok(byRoute[route] > 0, `${route} shows no status dots to check`);
        }
        assert.ok(
            projects.some((project) => byRoute[`/projects/${project.slug}`] > 0),
            "no project page shows a status dot"
        );
    });
});
