// The server side of the Spotify section, with synthetic responses only.

import assert from "node:assert/strict";
import { test } from "node:test";

import handler from "../api/spotify-top-artists.js";
import { createTopArtists } from "../server/spotify.js";
import { cleanArtists } from "../src/content/spotifyArtists.js";

const env = { SPOTIFY_CLIENT_ID: "client", SPOTIFY_CLIENT_SECRET: "secret-value", SPOTIFY_REFRESH_TOKEN: "refresh-value" };
const artist = (i, extra = {}) => ({
    name: `Synthetic Artist ${i}`,
    external_urls: { spotify: `https://open.spotify.com/artist/${String(i).repeat(22)}` },
    images: [{ url: `https://i.scdn.co/image/large${i}` }, { url: `https://i.scdn.co/image/mid${i}` }],
    followers: { total: 5 },
    ...extra,
});
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers });

function setup(top, { token = () => json({ access_token: "access-value" }), ...options } = {}) {
    const asked = [];
    const logs = [];
    let clock = 0;
    const get = createTopArtists({
        env,
        fetchImpl: async (url, init) => (asked.push({ url, init }), url.includes("accounts.") ? token() : top()),
        now: () => clock,
        log: (line) => logs.push(line),
        ...options,
    });

    return { get, asked, logs, advance: (seconds) => (clock += seconds * 1000) };
}

test("returns five short-term artists with allowlisted fields only", async () => {
    const { get, asked } = setup(() => json({ items: [1, 2, 3, 4, 5, 6].map((i) => artist(i)) }));
    const { body, cacheSeconds } = await get();

    assert.equal(body.state, "ready");
    assert.equal(body.artists.length, 5);
    assert.deepEqual(Object.keys(body.artists[0]), ["name", "url", "image"]);
    assert.match(body.artists[0].image, /mid1$/);
    assert.match(asked[1].url, /\/me\/top\/artists\?time_range=short_term&limit=5$/);
    assert.equal(cacheSeconds, 21600);
    assert.doesNotMatch(JSON.stringify(body), /secret-value|refresh-value|access-value|followers/);
});

test("drops entries and artwork that fail validation", () => {
    const good = { name: "A", url: `https://open.spotify.com/artist/${"a".repeat(22)}` };

    assert.deepEqual(
        cleanArtists([good, { ...good, url: "javascript:alert(1)" }, { ...good, name: "" }, { ...good, image: "https://evil.example/x" }]),
        [good, good]
    );
    assert.deepEqual(cleanArtists("nope"), []);
});

test("is unconfigured without credentials and calls nothing", async () => {
    const { get, asked } = setup(() => assert.fail("must not fetch"), { env: {} });

    assert.equal((await get()).body.state, "unconfigured");
    assert.equal(asked.length, 0);
});

test("an empty history is empty, not an error", async () => {
    const { get } = setup(() => json({ items: [] }));
    assert.equal((await get()).body.state, "empty");
});

test("retries an expired access token once with a new one", async () => {
    let calls = 0;
    const { get, asked } = setup(() => (calls++ ? json({ items: [artist(1)] }) : json({}, 401)));

    assert.equal((await get()).body.state, "ready");
    assert.equal(asked.filter(({ url }) => url.includes("accounts.")).length, 2);
});

for (const [name, top, options, log] of [
    ["a second 401", () => json({}, 401), {}, /HTTP 401/],
    ["an expired refresh token", () => json({ items: [] }), { token: () => json({ error: "invalid_grant" }, 400) }, /authorize again/],
    ["refused access", () => json({ error: {} }, 403), {}, /HTTP 403/],
    ["a server error page", () => new Response("<html>", { status: 502 }), {}, /not JSON/],
    ["an unexpected shape", () => json({ artists: [] }), {}, /HTTP 200/],
    ["invalid records", () => json({ items: [artist(1, { name: 5 })] }), {}, /no artist passed/],
]) {
    test(`is unavailable after ${name}, without logging secrets`, async () => {
        const { get, logs } = setup(top, options);
        const { body, cacheSeconds } = await get();

        assert.deepEqual(body, { state: "unavailable", artists: [] });
        assert.equal(cacheSeconds, 300);
        assert.match(logs.join(), log);
        assert.doesNotMatch(logs.join(), /secret-value|refresh-value|access-value/);
    });
}

test("waits out a rate limit before asking again", async () => {
    const { get, asked, advance } = setup(() => json({}, 429, { "retry-after": "1800" }));

    assert.equal((await get()).cacheSeconds, 1800);
    const count = asked.length;
    advance(1799);
    await get();
    assert.equal(asked.length, count);
    advance(2);
    await get();
    assert.ok(asked.length > count);
});

test("serves concurrent and repeat requests from one call", async () => {
    const { get, asked, advance } = setup(() => json({ items: [artist(1)] }));

    await Promise.all([get(), get(), get()]);
    assert.equal(asked.length, 2);
    advance(601);
    await get();
    assert.equal(asked.length, 4);
});

test("the function refuses writes and query strings", async () => {
    const call = async (method, url) => {
        const headers = {};
        const response = { setHeader: (k, v) => (headers[k] = v), end() {} };
        await handler({ method, url }, response);
        return [response.statusCode, headers["Cache-Control"]];
    };

    assert.deepEqual(await call("POST", "/api/spotify-top-artists"), [405, "no-store"]);
    assert.deepEqual(await call("GET", "/api/spotify-top-artists?bust=1"), [400, "no-store"]);
});
