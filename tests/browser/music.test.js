// The In rotation section with synthetic artists, and its absence without any.

import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { startSite } from "./harness.js";

async function about(options, run) {
    const site = await startSite(options);
    try {
        await site.page.goto("/about");
        await run(site.page);
    } finally {
        await site.close();
    }
}

describe("In rotation", () => {
    test("lists ranked artists as plain text with links and attribution", () =>
        about({ fixture: true }, async (page) => {
            const view = await page.eval(`(() => {
                const el = document.querySelector("#in-rotation");
                return {
                    text: el.textContent,
                    links: [...el.querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("href"), a.rel]),
                    media: el.querySelectorAll("img, li b").length,
                };
            })()`);

            assert.match(view.text, /month before Mar 1, 2099/);
            assert.deepEqual(view.links[1], ["2. <b>Markup</b>", "https://www.last.fm/music/Markup", "noreferrer"]);
            assert.deepEqual(view.links.at(-2).slice(0, 2), ["Powered by AudioScrobbler and Last.fm", "https://www.last.fm"]);
            assert.equal(view.media, 0);
            assert.doesNotMatch(view.text, /plays|scrobbles|spotify/i);
        }));

    test("is not there at all without data", () =>
        about({ fixture: true, files: { "../synced/music.json": "music-empty.json" } }, async (page) => {
            assert.equal(await page.eval(`document.querySelector("#in-rotation")`), null);
            assert.equal(await page.eval(`document.body.textContent.includes("most-listened")`), false);
            assert.ok(await page.eval(`!!document.querySelector("#recent-films")`));
        }));
});
