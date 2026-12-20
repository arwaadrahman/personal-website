// The Favorites section: real choices, every group, and nothing at all.

import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { entertainment } from "../../src/content/entertainment.js";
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

const texts = (page, selector) =>
    page.eval(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((el) => el.textContent)`);

describe("favorites", () => {
    test("shows chosen titles and hides unfilled groups", () =>
        about({}, async (page) => {
            assert.deepEqual(await texts(page, "#favorites h3"), ["TV shows"]);
            assert.deepEqual(await texts(page, ".favoritesList li"), entertainment.tvShows);
            assert.doesNotMatch((await texts(page, "#favorites"))[0], /rating|watched|\d/i);
            assert.deepEqual(await texts(page, "#recent-films, #favorite-shows, #in-rotation"), []);
        }));

    test("shows every filled group as plain text", () =>
        about({ fixture: true }, async (page) => {
            assert.deepEqual(await texts(page, "#favorites h3"), ["TV shows", "Currently watching", "Movies", "Music"]);
            assert.ok((await texts(page, ".favoritesList li")).includes("<b>Markup</b>"));
            assert.deepEqual(await texts(page, "#favorites b, #favorites a, #favorites img"), []);
        }));

    test("is absent when nothing is chosen", () =>
        about({ fixture: true, files: { "./entertainment.js": "entertainment-empty.js" } }, async (page) => {
            assert.deepEqual(await texts(page, "#favorites"), []);
        }));
});
