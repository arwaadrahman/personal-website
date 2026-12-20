// The monthly artist snapshot against synthetic Last.fm responses.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";

import { showSnapshot } from "../../src/content/musicSnapshot.js";
import { syncSources } from "../../src/content/sources.js";
import { runSource } from "./framework.js";
import { music } from "./sources/music.js";

const config = { ...syncSources.music, writtenApproval: "2026-01-01" };
const env = { LASTFM_API_KEY: "key-value", LASTFM_USERNAME: "name-value" };
const MARCH = new Date("2026-03-01T06:00:00Z");
const LATE_MARCH = new Date("2026-03-31T23:00:00Z");
const APRIL = new Date("2026-04-01T00:00:00Z");

const artist = (name) => ({
    name,
    url: `https://www.last.fm/music/${encodeURIComponent(name)}`,
    playcount: "987",
    image: [{ "#text": "https://lastfm.freetls.fastly.net/i/u/x.png" }],
});
const reply = (body, status = 200) => async () => new Response(JSON.stringify(body), { status });
const top = (...names) => reply({ topartists: { artist: names.map(artist), "@attr": { user: "name-value" } } });

let dir;
beforeEach(() => (dir = fs.mkdtempSync(path.join(os.tmpdir(), "music-test-"))));
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const file = () => path.join(dir, "music.json");
const saved = () => JSON.parse(fs.readFileSync(file(), "utf8"));
const run = (fetchImpl, options) => runSource(music, { dir, config, env, fetchImpl, now: MARCH, ...options });
const never = () => assert.fail("must not fetch");

test("asks for one month and keeps rank, name and link only", async () => {
    let asked;
    const answer = top("One", "Two & Three", "C", "D", "E", "Sixth");
    assert.equal((await run((url) => ((asked = new URL(url)), answer()))).status, "updated");

    assert.equal(asked.searchParams.get("method"), "user.gettopartists");
    assert.equal(asked.searchParams.get("period"), "1month");
    assert.equal(saved().items.length, 5);
    assert.deepEqual(saved().items[1], { rank: 2, name: "Two & Three", url: "https://www.last.fm/music/Two%20%26%20Three" });
    assert.doesNotMatch(fs.readFileSync(file(), "utf8"), /987|playcount|image|fastly|key-value|name-value/);
});

test("accepts a single artist sent as an object", async () => {
    await run(reply({ topartists: { artist: artist("Solo") } }));
    assert.equal(saved().items[0].name, "Solo");
});

test("does nothing without credentials", async () => {
    assert.equal((await run(never, { env: {} })).status, "not configured");
    assert.equal((await run(never, { env: { LASTFM_API_KEY: "k" } })).status, "not configured");
});

test("writes nothing before written approval, though a dry run works", async () => {
    const unapproved = { ...config, writtenApproval: null };

    assert.equal((await run(never, { config: unapproved })).status, "awaiting written approval");
    assert.equal((await run(top("One"), { config: unapproved, dryRun: true })).status, "would update");
    assert.deepEqual(fs.readdirSync(dir), []);
});

describe("monthly refresh", () => {
    test("is not fetched again in the same month", async () => {
        await run(top("One"));
        const before = fs.readFileSync(file(), "utf8");

        assert.equal((await run(never, { now: LATE_MARCH })).status, "not due");
        assert.equal(fs.readFileSync(file(), "utf8"), before);
    });

    test("rolls over in a new month, restamping an unchanged ranking", async () => {
        await run(top("One"));

        assert.equal((await run(top("One"), { now: APRIL })).status, "updated");
        assert.equal(saved().updatedAt, APRIL.toISOString());
    });

    test("stays due after an empty history, without rewriting", async () => {
        assert.equal((await run(top())).status, "unchanged");
        assert.deepEqual(fs.readdirSync(dir), []);
        assert.equal((await run(top("One"), { now: LATE_MARCH })).status, "updated");
    });
});

for (const [name, fetchImpl, reason] of [
    ["an empty history", top(), /returned nothing/],
    ["a bad key", reply({ error: 10, message: "key-value" }, 403), /rejected the API key/],
    ["private listening data", reply({ error: 17 }, 403), /is private/],
    ["a rate limit", reply({ error: 29 }), /rate limited/],
    ["a server error", reply({}, 500), /HTTP 500/],
    ["a network failure", async () => Promise.reject(new TypeError("name-value")), /request failed/],
    ["an unexpected shape", reply({ artists: [] }), /unexpected shape/],
    ["text that is not JSON", async () => new Response("<html>"), /not JSON/],
    ["only invalid artists", reply({ topartists: { artist: [{ name: "x", url: "https://evil.example/" }] } }), /no artist passed/],
]) {
    test(`keeps last month's snapshot after ${name}, without leaking credentials`, async () => {
        await run(top("One"));
        const before = fs.readFileSync(file(), "utf8");
        const result = await run(fetchImpl, { now: APRIL });

        assert.match(result.error, reason);
        assert.doesNotMatch(JSON.stringify(result), /key-value|name-value/);
        assert.equal(fs.readFileSync(file(), "utf8"), before);
    });
}

test("a snapshot is shown only when it has artists and is recent", () => {
    const feed = { updatedAt: "2026-03-01T00:00:00Z", items: [{}] };

    assert.equal(showSnapshot(feed, APRIL), true);
    assert.equal(showSnapshot(feed, new Date("2026-05-11T00:00:00Z")), false);
    assert.equal(showSnapshot({ ...feed, items: [] }, APRIL), false);
    assert.equal(showSnapshot({ updatedAt: null, items: [] }, APRIL), false);
});
