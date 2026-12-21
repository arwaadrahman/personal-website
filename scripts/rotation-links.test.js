// Current Rotation links go to the item's own page, never to a search result.
// Each URL was opened and checked against the item before it was recorded.

import assert from "node:assert/strict";
import { test } from "node:test";

import { currentRotation } from "../src/content/interests.js";

const EXPECTED = {
    listening: "https://open.spotify.com/artist/3mIj9lX2MWuHmhNCA7LSCW", // The 1975, artist page
    watching: "https://www.imdb.com/title/tt0458290/", // Star Wars: The Clone Wars, 2008 TV series
    reading: "https://www.goodreads.com/book/show/214331246.Sunrise_on_the_Reaping",
};

test("each rotation item links to its own page", () => {
    assert.deepEqual(Object.fromEntries(currentRotation.map((item) => [item.id, item.href])), EXPECTED);
});

test("no rotation link is a search page", () => {
    for (const item of currentRotation) {
        const url = new URL(item.href);
        assert.ok(!/\/(search|find)(\/|$)/.test(url.pathname), `${item.id} links to a search page`);
        assert.equal(url.search, "", `${item.id} has a query string`);
    }
});
