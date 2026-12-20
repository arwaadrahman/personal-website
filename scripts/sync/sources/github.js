// Recent commits on the default branch of allowlisted public repositories. Only
// the subject line, short hash and date are kept; links are built here, not copied.

import { isSafeText, itemErrors } from "../../../src/content/syncedSchema.js";
import { fetchText, SyncError } from "../framework.js";

const KEEP = 5;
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

async function commitsFor(repo, config, fetchImpl) {
    const info = await getJson(`${API}/${repo}`, { fetchImpl, allowNotFound: true });

    // Gone or no longer public: drop its records rather than keep showing them.
    if (info === null || info.private !== false) return null;
    if (info.full_name?.toLowerCase() !== repo.toLowerCase()) throw new SyncError("repository name does not match");

    const commits = await getJson(`${API}/${repo}/commits?per_page=50`, { fetchImpl });
    if (!Array.isArray(commits)) throw new SyncError("commit list has an unexpected shape");

    return commits
        .filter((entry) => isOwnWork(entry, config.username))
        .map((entry) => {
            const sha = String(entry.sha).slice(0, 7);
            const date = entry.commit?.committer?.date;

            return {
                repo,
                sha,
                title: String(entry.commit?.message ?? "").split("\n")[0].trim(),
                date,
                url: `https://github.com/${repo}/commit/${sha}`,
            };
        });
}

export const github = {
    name: "github",
    async collect({ config, fetchImpl }) {
        const items = [];
        const warnings = [];
        let skipped = 0;
        let withdrawn = 0;

        for (const repo of config.repositories) {
            const commits = await commitsFor(repo, config, fetchImpl);

            if (commits === null) {
                withdrawn += 1;
                warnings.push(`${repo} is not publicly readable; its records were removed`);
                continue;
            }

            for (const commit of commits) {
                if (!isSafeText(commit.title, 120) || itemErrors("github", commit, config).length) skipped += 1;
                else items.push(commit);
            }
        }

        if (skipped) warnings.push(`${skipped} commits were left out by validation`);
        items.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

        return { items: items.slice(0, KEEP), warnings, mayEmpty: withdrawn > 0 };
    },
};
