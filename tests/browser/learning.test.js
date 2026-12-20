// The learning page and home summary, without and with synthetic progress.

import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { startSite } from "./harness.js";

async function visit(options, run) {
    const site = await startSite(options);
    try {
        await run(site.page);
    } finally {
        await site.close();
    }
}

const text = (page, selector) => page.eval(`document.querySelector(${JSON.stringify(selector)}).textContent`);

describe("learning progress", () => {
    test("claims nothing when nothing is recorded", () =>
        visit({}, async (page) => {
            await page.goto("/learning");
            const view = await text(page, ".learningGrid");

            assert.match(view, /Supervised Machine Learning: Regression and Classification/);
            assert.match(view, /Topics to cover.*Linked lists/);
            assert.doesNotMatch(view, /completed|solved|certificate|%/i);
            assert.equal(await page.eval(`document.querySelectorAll("progress").length`), 0);

            await page.goto("/");
            assert.doesNotMatch(await text(page, "[aria-labelledby=home-learning]"), /\d+ of \d+/);
        }));

    test("shows the same counts on the learning and home pages", () =>
        visit({ fixture: true, files: { "./progress.js": "progress.js" } }, async (page) => {
            await page.goto("/learning");
            const view = await text(page, ".learningGrid");

            assert.match(view, /1 of 3 modules completed/);
            assert.match(view, /Introduction to Machine Learning\. Learned: Synthetic concept/);
            assert.match(view, /Synthetic milestone/);
            assert.doesNotMatch(await text(page, ".learningList"), /20\d\d|Jan|Feb|Dec/);
            assert.equal(await page.eval(`document.querySelectorAll(".learningCard time").length`), 0);
            assert.match(view, /<b>Markup<\/b>/);
            assert.equal(await page.eval(`document.querySelectorAll(".learningCard b").length`), 0);
            assert.deepEqual(
                await page.eval(`(() => { const p = document.querySelector("progress"); return [p.value, p.max]; })()`),
                [2, 25]
            );
            assert.equal(
                await page.eval(`document.querySelector('a[href="https://leetcode.com/problems/two-sum/"]').rel`),
                "noreferrer"
            );

            await page.goto("/");
            const summary = await text(page, "[aria-labelledby=home-learning]");
            assert.match(summary, /1 of 10 modules completed/);
            assert.match(summary, /2 of 25 problems solved/);
        }));
});
