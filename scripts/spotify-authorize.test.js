import assert from "node:assert/strict";
import { test } from "node:test";

import { authorizeUrl, exchange, readCallback } from "./spotify-authorize.js";

test("asks for the top-artists scope only, over a loopback redirect", () => {
    const query = new URL(authorizeUrl("client", "s")).searchParams;

    assert.equal(query.get("scope"), "user-top-read");
    assert.equal(query.get("redirect_uri"), "http://127.0.0.1:8888/callback");
});

test("ignores a callback with the wrong state", () => {
    assert.equal(readCallback("/callback?code=x&state=other", "s"), null);
    assert.equal(readCallback("/callback?code=x&state=s", "s").code, "x");
});

test("saves nothing when the grant is broader than asked", async () => {
    const fetchImpl = async () =>
        new Response(JSON.stringify({ refresh_token: "r", scope: "user-top-read user-read-private" }));

    await assert.rejects(exchange({ code: "c", clientId: "i", clientSecret: "s", fetchImpl }), /unexpected set/);
});
