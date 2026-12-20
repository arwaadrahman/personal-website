// The Favorites adapter against synthetic data and a throwaway key: no network,
// no real sheet.

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";

import { syncSources } from "../../src/content/sources.js";
import { runSource } from "./framework.js";
import { favorites, rank } from "./sources/favorites.js";

const config = syncSources.favorites;
const { privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" },
});
const ID = "synthetic-sheet-id-000000000000";
const env = {
    FAVORITES_SHEET_ID: ID,
    GOOGLE_SERVICE_ACCOUNT_KEY: JSON.stringify({ client_email: "robot@example.test", private_key: privateKey }),
};
const HEADER = ["Content", "Genre", "Format", "Personal Rating", "IMDB Rating", "Status", "Private Notes"];

function sheetApi({ header = HEADER, titles, genres, ratings }, asked = []) {
    return async (url, options) => {
        asked.push({ url, options });
        if (url.includes("oauth2")) return new Response('{"access_token":"t"}');
        if (!url.includes("batchGet")) return new Response(JSON.stringify({ values: [header] }));

        return new Response(JSON.stringify({ valueRanges: [titles, genres, ratings].map((c) => ({ values: [c] })) }));
    };
}

const sample = { titles: ["Alpha", "Beta", "Gamma"], genres: ["Drama", ""], ratings: [8, 9.5, "8"] };

let dir;
beforeEach(() => (dir = fs.mkdtempSync(path.join(os.tmpdir(), "favorites-test-"))));
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const run = (fetchImpl, options) => runSource(favorites, { dir, config, env, fetchImpl, ...options });

describe("ranking", () => {
    test("sorts by personal rating, shares ranks on ties and omits blank genres", () => {
        const rows = [
            { title: "Zed", genre: "Comedy", rating: 8 },
            { title: "Top", rating: 10 },
            { title: "Amy", genre: " ", rating: "8" },
            { title: "Low", rating: 2 },
        ];

        assert.deepEqual(rank(rows, config).items, [
            { rank: 1, title: "Top", rating: 10 },
            { rank: 2, title: "Amy", rating: 8 },
            { rank: 2, title: "Zed", genre: "Comedy", rating: 8 },
            { rank: 4, title: "Low", rating: 2 },
        ]);
    });

    test("skips unrated, invalid, hidden and duplicate rows", () => {
        const rows = [
            { title: "No rating", rating: "" },
            { title: "", rating: 9 },
            { title: "Text rating", rating: "great" },
            { title: "Out of range", rating: 11 },
            { title: "mail a@example.com", rating: 9 },
            { title: "Held Back", rating: 9 },
            { title: "Twice", rating: 5 },
            { title: "twice", rating: 7 },
        ];
        const { items, rejected } = rank(rows, { ...config, hidden: ["held back"] });

        assert.deepEqual(items, [{ rank: 1, title: "twice", rating: 7 }]);
        assert.equal(rejected, 3);
    });

    test("tidies genre spacing without touching titles or ratings", () => {
        const { items } = rank([{ title: "Odd  Title ,x", genre: " Drama ,  Crime,,Mystery , ", rating: 8.7 }], config);
        assert.deepEqual(items, [{ rank: 1, title: "Odd  Title ,x", genre: "Drama, Crime, Mystery", rating: 8.7 }]);
    });

    test("keeps a show whose genre is long or unusable", () => {
        const long = Array.from({ length: 12 }, () => "Adventure").join(", ");
        const rows = [
            { title: "Long", genre: long, rating: 9 },
            { title: "Endless", genre: "x".repeat(300), rating: 8 },
            { title: "Address", genre: "a@example.com", rating: 7 },
        ];
        const { items, rejected, omitted } = rank(rows, config);

        assert.equal(items[0].genre, long);
        assert.deepEqual(items.slice(1).map((item) => "genre" in item), [false, false]);
        assert.deepEqual([rejected, omitted], [0, 2]);
    });

    test("cuts at the configured limit", () => {
        const rows = Array.from({ length: 14 }, (_, i) => ({ title: `Show ${i}`, rating: 7 }));
        assert.equal(rank(rows, config).items.length, 10);
        assert.equal(rank(rows, { ...config, limit: 3 }).items.length, 3);
    });
});

describe("adapter", () => {
    test("requests read-only access and only the approved columns", async () => {
        const asked = [];
        assert.equal((await run(sheetApi(sample, asked))).status, "updated");

        const claims = JSON.parse(Buffer.from(asked[0].options.body.get("assertion").split(".")[1], "base64url"));
        assert.equal(claims.scope, "https://www.googleapis.com/auth/spreadsheets.readonly");
        assert.deepEqual(new URL(asked[2].url).searchParams.getAll("ranges"), [
            "'TV Shows'!A2:A2000",
            "'TV Shows'!B2:B2000",
            "'TV Shows'!D2:D2000",
        ]);
        assert.ok(asked.slice(1).every(({ options }) => options.method === "GET"));
    });

    test("writes neither the sheet ID nor anything outside the allowlist", async () => {
        await run(sheetApi(sample));
        const saved = fs.readFileSync(path.join(dir, "favorites.json"), "utf8");

        assert.doesNotMatch(saved, new RegExp(`${ID}|robot@|Private|PRIVATE`));
        assert.deepEqual(Object.keys(JSON.parse(saved).items[0]), ["rank", "title", "rating"]);
    });

    test("uses a short-lived access token without any key", async () => {
        const asked = [];
        const keyless = { FAVORITES_SHEET_ID: ID, GOOGLE_ACCESS_TOKEN: "short-lived" };

        assert.equal((await run(sheetApi(sample, asked), { env: keyless })).status, "updated");
        assert.ok(asked.every(({ url }) => !url.includes("oauth2")));
        assert.equal(asked[0].options.headers.authorization, "Bearer short-lived");
    });

    test("is skipped, not failed, without credentials", async () => {
        const result = await run(() => assert.fail("must not fetch"), { env: {} });
        assert.equal(result.status, "not configured");
        assert.deepEqual(fs.readdirSync(dir), []);
    });

    for (const [name, fetchImpl, options, reason] of [
        ["a missing column", sheetApi({ ...sample, header: ["Content"] }), {}, /no "Genre" column/],
        ["refused access", async () => new Response("", { status: 403 }), {}, /HTTP 403/],
        ["an emptied tab", sheetApi({ titles: [], genres: [], ratings: [] }), {}, /returned nothing/],
        ["a broken key", sheetApi(sample), { env: { ...env, GOOGLE_SERVICE_ACCOUNT_KEY: "nope" } }, /key could not be read/],
    ]) {
        test(`keeps the last good list after ${name}, without leaking the ID`, async () => {
            await run(sheetApi(sample));
            const before = fs.readFileSync(path.join(dir, "favorites.json"), "utf8");
            const result = await run(fetchImpl, options);

            assert.match(result.error, reason);
            assert.ok(!result.error.includes(ID));
            assert.equal(fs.readFileSync(path.join(dir, "favorites.json"), "utf8"), before);
        });
    }
});
