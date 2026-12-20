// npm run approve -- --source=github
// Copies a reviewed draft into the public data folder. Running this is the owner's
// approval; nothing else writes src/synced. Review `git diff` before committing.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { syncSources } from "../../src/content/sources.js";
import { feedErrors } from "../../src/content/syncedSchema.js";

// Sources with a public feed. Favorites are chosen by hand in
// src/content/entertainment.js, so their drafts are never copied.
export const PUBLISHABLE = ["github"];

export function approve(source, { from, to, config = syncSources[source] }) {
    if (!PUBLISHABLE.includes(source)) throw new Error(`${source} has no public feed`);

    let feed;
    try {
        feed = JSON.parse(fs.readFileSync(path.join(from, `${source}.json`), "utf8"));
    } catch {
        throw new Error("no readable draft; run npm run sync first");
    }
    const errors = feedErrors(source, feed, config);
    if (errors.length) throw new Error(`draft failed validation: ${errors.join("; ")}`);

    fs.writeFileSync(path.join(to, `${source}.json`), `${JSON.stringify(feed, null, 4)}\n`);
    return feed.items.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const source = process.argv[2]?.match(/^--source=(\w+)$/)?.[1];

    try {
        if (!source) throw new Error("usage: npm run approve -- --source=name");
        const count = approve(source, { from: path.join(root, "private/review"), to: path.join(root, "src/synced") });
        console.log(`${source}: ${count} records copied to src/synced. Review git diff before committing.`);
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
