// Daily commit counts on the default branch of allowlisted public repositories.
// Commit messages are read only to recognise sync commits and are never published.

import { itemErrors } from "../../../src/content/syncedSchema.js";
import { fetchText, SyncError } from "../framework.js";

const KEEP = 5;
const PAGE = 100;
const API = "https://api.github.com/repos";

async function getJson(url, options) {
    const body = await fetchText(url, { accept: "application/vnd.github+json", ...options });
    if (body === null) return null;

    try {
        return JSON.parse(body);
    } catch {
        throw new SyncError("response is not JSON");
    }
}

// Merges, bots and the sync job's own commits are not development activity.
function isOwnWork(entry, username) {
    return (
        entry?.author?.login?.toLowerCase() === username.toLowerCase() &&
        entry.author.type !== "Bot" &&
        entry.parents?.length < 2 &&
        !/^chore\(sync\)/i.test(entry.commit?.message ?? "")
    );
}

// One record per day: how many commits, and the newest one's hash and link.
function byDay(repo, commits, config) {
    const days = new Map();
    let skipped = 0;

    for (const entry of commits) {
        const stamp = entry.commit?.committer?.date;
        const date = typeof stamp === "string" ? stamp.slice(0, 10) : "";
        const sha = String(entry.sha).slice(0, 7);
        const day = { repo, date, commits: 1, sha, url: `https://github.com/${repo}/commit/${sha}` };

        if (itemErrors("github", day, config).length) skipped += 1;
        else if (days.has(date)) days.get(date).commits += 1;
        else days.set(date, day);
    }

    return { days: [...days.values()], skipped };
}

async function activityFor(repo, config, fetchImpl) {
    const info = await getJson(`${API}/${repo}`, { fetchImpl, allowNotFound: true });

    // Gone or no longer public: drop its records rather than keep showing them.
    if (info === null || info.private !== false) return null;
    if (info.full_name?.toLowerCase() !== repo.toLowerCase()) throw new SyncError("repository name does not match");

    const commits = await getJson(`${API}/${repo}/commits?per_page=${PAGE}`, { fetchImpl });
    if (!Array.isArray(commits)) throw new SyncError("commit list has an unexpected shape");

    const result = byDay(repo, commits.filter((entry) => isOwnWork(entry, config.username)), config);

    // A full page may cut its oldest day in half, which would undercount it.
    if (commits.length === PAGE) {
        const oldest = String(commits.at(-1).commit?.committer?.date).slice(0, 10);
        result.days = result.days.filter((day) => day.date !== oldest);
    }

    return result;
}

export const github = {
    name: "github",
    async collect({ config, fetchImpl }) {
        const items = [];
        const warnings = [];
        let skipped = 0;
        let withdrawn = 0;

        for (const repo of config.repositories) {
            const activity = await activityFor(repo, config, fetchImpl);

            if (activity === null) {
                withdrawn += 1;
                warnings.push(`${repo} is not publicly readable; its records were removed`);
                continue;
            }

            items.push(...activity.days);
            skipped += activity.skipped;
        }

        if (skipped) warnings.push(`${skipped} commits were left out by validation`);
        items.sort((a, b) => b.date.localeCompare(a.date) || a.repo.localeCompare(b.repo));

        return { items: items.slice(0, KEEP), warnings, mayEmpty: withdrawn > 0 };
    },
};
