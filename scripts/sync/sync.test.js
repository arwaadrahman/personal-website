// Synchronization against fixtures: no network. Each test gets its own folder.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import { fetchText, runSource } from "./framework.js";
import { buildReport } from "./report.js";

const FIRST = new Date("2026-05-01T00:00:00Z");
const LATER = new Date("2026-05-02T00:00:00Z");

const reply = (body, status = 200, headers = {}) => async () => new Response(body, { status, headers });

// A synthetic source: the framework is tested without any real service.
let answer;
const source = {
    name: "favorites",
    collect: async ({ fetchImpl }) => ({ items: answer(await fetchImpl("https://example.test")) }),
};
const ok = (...titles) => () => titles.map((title, i) => ({ rank: i + 1, title }));

let dir;
beforeEach(() => (dir = fs.mkdtempSync(path.join(os.tmpdir(), "sync-test-"))));
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const run = (fetchImpl, options) =>
    runSource(source, { dir, config: {}, fetchImpl: fetchImpl ?? (async () => new Response("")), now: FIRST, ...options });
const saved = () => fs.readFileSync(path.join(dir, "favorites.json"), "utf8");

test("stops reading an oversized response", async () => {
    await assert.rejects(fetchText("https://x", { fetchImpl: reply("x".repeat(100)), maxBytes: 10 }), /too large/);
});

test("a dry run writes nothing", async () => {
    answer = ok("A");
    assert.equal((await run(undefined, { dryRun: true })).status, "would update");
    assert.deepEqual(fs.readdirSync(dir), []);
});

test("leaves the file alone when nothing changed, and replaces a tampered one", async () => {
    answer = ok("A");
    await run();
    const before = saved();
    assert.equal((await run(undefined, { now: LATER })).status, "unchanged");
    assert.equal(saved(), before);

    fs.writeFileSync(path.join(dir, "favorites.json"), '{"items":"<script>"}');
    assert.equal((await run()).status, "updated");
});

test("keeps the last good records after a failure or an emptied source", async () => {
    answer = ok("A");
    await run();
    const before = saved();

    for (const [make, reason] of [
        [() => { throw new Error("boom with secret-value"); }, /unexpected error/],
        [() => [], /returned nothing/],
        [() => [{ rank: 1, title: "x@example.com" }], /failed validation/],
    ]) {
        answer = make;
        const result = await run(undefined, { now: LATER });
        assert.equal(result.status, "failed");
        assert.match(result.error, reason);
        assert.doesNotMatch(result.error, /secret-value/);
        assert.equal(saved(), before);
    }
});

test("health records the last success separately from data changes", () => {
    const good = buildReport({}, [{ source: "favorites", status: "unchanged" }], FIRST);
    const failed = buildReport(good, [{ source: "favorites", status: "failed", error: "HTTP 500" }], LATER);

    assert.deepEqual(failed.favorites, {
        lastAttempt: LATER.toISOString(),
        lastSuccess: FIRST.toISOString(),
        status: "failed",
        error: "HTTP 500",
    });
});

test("the scheduled workflow stays gated and publishes nothing", () => {
    const workflow = fs.readFileSync(new URL("../../.github/workflows/sync.yml", import.meta.url), "utf8");
    assert.match(workflow, /if: vars\.SYNC_ENABLED == 'true'/);
    assert.match(workflow, /contents: read/);
    assert.match(workflow, /run\.js --dry-run/);
    assert.doesNotMatch(workflow, /git (add|commit|push)|upload-artifact|LASTFM|contents: write/);
});

test("collects into an ignored folder, never the public one", () => {
    const read = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8");
    assert.match(read("./run.js"), /"private\/review"/);
    assert.doesNotMatch(read("./run.js"), /src\/synced/);
    assert.match(read("../../.gitignore"), /^\/private\/$/m);
});
