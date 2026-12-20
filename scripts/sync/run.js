// npm run sync [-- --dry-run] [--allow-empty] [--source=name]

import path from "node:path";
import { fileURLToPath } from "node:url";

import { syncSources } from "../../src/content/sources.js";
import { runSource } from "./framework.js";
import { writeReport } from "./report.js";
import { sources } from "./sources/index.js";

const args = process.argv.slice(2);
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src/synced");
const only = args.find((arg) => arg.startsWith("--source="))?.split("=")[1];
const unknown = args.filter((arg) => !/^--(dry-run|allow-empty|source=\w+)$/.test(arg));
const selected = sources.filter((source) => !only || source.name === only);

if (unknown.length || (only && !selected.length)) {
    console.error(`Unknown argument or source: ${unknown.join(" ") || only}`);
    process.exit(2);
}

// Each source stands alone, so one failing does not stop the others.
const results = await Promise.all(
    selected.map((source) =>
        runSource(source, {
            dir,
            config: syncSources[source.name],
            dryRun: args.includes("--dry-run"),
            allowEmpty: args.includes("--allow-empty"),
        })
    )
);

for (const { source, status, count, error, warnings } of results) {
    const detail = error ?? (count === undefined ? "" : `${count} records`);
    console.log(`${source}: ${status}${detail ? ` (${detail})` : ""}`);
    for (const warning of warnings) console.log(`  warning: ${warning}`);
}

if (!args.includes("--dry-run")) writeReport(path.resolve(dir, "../../.sync-status.json"), results);

process.exitCode = results.some((result) => result.status === "failed") ? 1 : 0;
