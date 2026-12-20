// Sync health, for the owner only: an ignored local file, and the run summary in
// GitHub Actions. Nothing here reaches the site or the repository.

import fs from "node:fs";

export function buildReport(previous, results, now = new Date()) {
    const report = { ...previous };

    for (const { source, status, error } of results) {
        const succeeded = ["updated", "unchanged", "would update"].includes(status);

        report[source] = {
            lastAttempt: now.toISOString(),
            lastSuccess: succeeded ? now.toISOString() : (previous[source]?.lastSuccess ?? null),
            status,
            ...(error && { error }),
        };
    }

    return report;
}

export function writeReport(file, results, { env = process.env, now } = {}) {
    let previous = {};
    try {
        previous = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
        // No earlier report, or an unreadable one: start again.
    }

    fs.writeFileSync(file, `${JSON.stringify(buildReport(previous, results, now), null, 4)}\n`);

    if (env.GITHUB_STEP_SUMMARY) {
        const rows = results.map((r) => `| ${r.source} | ${r.status} | ${r.error ?? ""} |`);
        fs.appendFileSync(env.GITHUB_STEP_SUMMARY, ["| Source | Result | Error |", "|---|---|---|", ...rows, ""].join("\n"));
    }
}
