// Synchronization against fixtures: no network. Each test gets its own folder.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";

import { feedState } from "../../src/content/feedState.js";
import { syncSources } from "../../src/content/sources.js";
import { fetchText, runSource } from "./framework.js";
import { buildReport } from "./report.js";
import { github } from "./sources/github.js";
import { letterboxd, parseFeed } from "./sources/letterboxd.js";

const RSS = fs.readFileSync(new URL("./fixtures/letterboxd.xml", import.meta.url), "utf8");
const REPO = "arwaadrahman/personal-website";
const FIRST = new Date("2026-05-01T00:00:00Z");
const LATER = new Date("2026-05-02T00:00:00Z");

const reply = (body, status = 200, headers = {}) => async () => new Response(body, { status, headers });

const commit = (sha, message, extra = {}) => ({
    sha: sha.repeat(40),
    author: { login: "arwaadrahman", type: "User" },
    parents: [{}],
    commit: {
        message,
        committer: { date: `2026-04-0${sha}T10:00:00Z` },
        author: { email: "someone@example.com" },
    },
    ...extra,
});

const githubApi = (commits, info = {}) => async (url) =>
    url.includes("/commits")
        ? new Response(JSON.stringify(commits))
        : new Response(JSON.stringify({ private: false, full_name: REPO, description: "secret", ...info }));

let dir;
beforeEach(() => (dir = fs.mkdtempSync(path.join(os.tmpdir(), "sync-test-"))));
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const run = (source, fetchImpl, options) =>
    runSource(source, { dir, config: syncSources[source.name], fetchImpl, now: FIRST, ...options });
const saved = (name) => fs.readFileSync(path.join(dir, `${name}.json`), "utf8");

describe("letterboxd", () => {
    test("keeps only allowlisted fields of diary entries, newest first", () => {
        const { items, warnings } = parseFeed(RSS, syncSources.letterboxd);

        assert.deepEqual(items, [
            {
                title: "Tom & Jerry's",
                year: 2021,
                watchedDate: "2026-03-04",
                rating: 3.5,
                url: "https://letterboxd.com/arwhutt/film/tom-jerry/1/",
            },
            { title: "Older Film", watchedDate: "2026-01-02", url: "https://letterboxd.com/arwhutt/film/older-film/" },
        ]);
        assert.match(warnings[0], /^2 entries/);
        assert.doesNotMatch(JSON.stringify(items), /private words|poster|Injected/);
    });

    for (const [name, fetchImpl, reason] of [
        ["an HTML error page", reply("<html>down</html>"), /not a complete RSS/],
        ["a truncated feed", reply(RSS.slice(0, 600)), /not a complete RSS/],
        ["a server error", reply("", 500), /HTTP 500/],
        ["a rate limit", reply("", 429), /rate limited/],
        ["a network failure", async () => Promise.reject(new TypeError("offline")), /request failed/],
        ["a timeout", async () => Promise.reject(new DOMException("slow", "TimeoutError")), /timed out/],
        ["an emptied feed", reply("<rss><channel></channel></rss>"), /returned nothing/],
    ]) {
        test(`keeps the last good records after ${name}`, async () => {
            await run(letterboxd, reply(RSS));
            const before = saved("letterboxd");

            const result = await run(letterboxd, fetchImpl, { now: LATER });

            assert.equal(result.status, "failed");
            assert.match(result.error, reason);
            assert.equal(saved("letterboxd"), before);
        });
    }

    test("leaves the file alone when nothing changed", async () => {
        assert.equal((await run(letterboxd, reply(RSS))).status, "updated");
        const before = saved("letterboxd");

        assert.equal((await run(letterboxd, reply(RSS), { now: LATER })).status, "unchanged");
        assert.equal(saved("letterboxd"), before);
    });

    test("a dry run writes nothing", async () => {
        assert.equal((await run(letterboxd, reply(RSS), { dryRun: true })).status, "would update");
        assert.deepEqual(fs.readdirSync(dir), []);
    });

    test("replaces a tampered file", async () => {
        fs.writeFileSync(path.join(dir, "letterboxd.json"), '{"items":"<script>"}');
        assert.equal((await run(letterboxd, reply(RSS))).status, "updated");
    });

    test("stops reading an oversized response", async () => {
        await assert.rejects(fetchText("https://x", { fetchImpl: reply("x".repeat(100)), maxBytes: 10 }), /too large/);
    });
});

describe("github", () => {
    test("publishes daily counts, never commit messages", async () => {
        const commits = [
            commit("7", "feat: two", { html_url: "https://evil.example/" }),
            commit("1", "secret subject\n\nprivate body"),
            commit("1", "another", { sha: "a".repeat(40) }),
            commit("2", "Merge branch", { parents: [{}, {}] }),
            commit("3", "chore(sync): update external activity"),
            commit("4", "chore: bump", { author: { login: "bot[bot]", type: "Bot" } }),
            commit("6", "someone else's", { author: { login: "other", type: "User" } }),
        ];

        assert.equal((await run(github, githubApi(commits))).status, "updated");
        assert.deepEqual(JSON.parse(saved("github")).items, [
            { repo: REPO, date: "2026-04-07", commits: 1, sha: "7777777", url: `https://github.com/${REPO}/commit/7777777` },
            { repo: REPO, date: "2026-04-01", commits: 2, sha: "1111111", url: `https://github.com/${REPO}/commit/1111111` },
        ]);
        assert.doesNotMatch(saved("github"), /feat|subject|another|private body|example\.com|evil/);
    });

    test("leaves out the day a full page may have cut short", async () => {
        const commits = [commit("7", "a"), ...Array.from({ length: 99 }, () => commit("1", "b"))];
        await run(github, githubApi(commits));

        assert.deepEqual(JSON.parse(saved("github")).items.map((day) => day.date), ["2026-04-07"]);
    });

    test("only asks about allowlisted repositories", async () => {
        const asked = [];
        const api = githubApi([commit("1", "feat: one")]);
        await run(github, (url) => (asked.push(url), api(url)));

        assert.ok(asked.length && asked.every((url) => url.startsWith(`https://api.github.com/repos/${REPO}`)));
    });

    test("never writes an Ion OS repository, even if allowlisted", async () => {
        const config = { username: "arwaadrahman", repositories: ["arwaadrahman/ionOS"] };
        const api = githubApi([commit("1", "feat: one")], { full_name: "arwaadrahman/ionOS" });

        await run(github, api, { config });
        assert.doesNotMatch(fs.existsSync(path.join(dir, "github.json")) ? saved("github") : "", /ionOS/);
    });

    for (const [name, fetchImpl] of [
        ["made private", githubApi([], { private: true })],
        ["removed", reply("", 404)],
    ]) {
        test(`drops the records of a repository that was ${name}`, async () => {
            await run(github, githubApi([commit("1", "feat: one")]));
            const result = await run(github, fetchImpl, { now: LATER });

            assert.equal(result.status, "updated");
            assert.deepEqual(JSON.parse(saved("github")).items, []);
        });
    }

    for (const [name, fetchImpl, reason] of [
        ["an exhausted rate limit", reply("", 403, { "x-ratelimit-remaining": "0" }), /rate limited/],
        ["text that is not JSON", reply("<html>"), /not JSON/],
        ["an unexpected shape", githubApi({ message: "no" }), /unexpected shape/],
    ]) {
        test(`keeps the last good records after ${name}`, async () => {
            await run(github, githubApi([commit("1", "feat: one")]));
            const before = saved("github");
            const result = await run(github, fetchImpl, { now: LATER });

            assert.match(result.error, reason);
            assert.equal(saved("github"), before);
        });
    }
});

test("a feed is unavailable, empty or ready, however old", () => {
    assert.equal(feedState({ updatedAt: null, items: [] }), "unavailable");
    assert.equal(feedState({ updatedAt: "2020-01-01T00:00:00Z", items: [] }), "empty");
    assert.equal(feedState({ updatedAt: "2020-01-01T00:00:00Z", items: [{}] }), "ready");
});

test("health records the last success separately from data changes", () => {
    const ok = buildReport({}, [{ source: "github", status: "unchanged" }], FIRST);
    const failed = buildReport(ok, [{ source: "github", status: "failed", error: "HTTP 500" }], LATER);

    assert.deepEqual(failed.github, {
        lastAttempt: LATER.toISOString(),
        lastSuccess: FIRST.toISOString(),
        status: "failed",
        error: "HTTP 500",
    });
});

test("the scheduled workflow stays gated", () => {
    const workflow = fs.readFileSync(new URL("../../.github/workflows/sync.yml", import.meta.url), "utf8");
    assert.match(workflow, /if: vars\.SYNC_ENABLED == 'true'/);
});
