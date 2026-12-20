// npm run review                      what is due, and what is waiting
// npm run review -- --done=rotation   record that Current Rotation was just checked
// npm run review -- --done=favorites  record that Favorites were just checked
//
// Review dates live in private/review/, which Git ignores, so no timestamp about
// how often the owner updates the site is ever published.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const CADENCE = { rotation: 7, favorites: 31 }; // days: weekly and monthly
const DAY = 86_400_000;

export function dueIn(state, now = new Date()) {
    return Object.fromEntries(
        Object.entries(CADENCE).map(([name, days]) => {
            const last = state[name] ? Date.parse(state[name]) : NaN;
            const left = Number.isNaN(last) ? 0 : Math.ceil((last + days * DAY - now.getTime()) / DAY);
            return [name, left];
        })
    );
}

const describe = (left) =>
    left <= 0 ? "due now" : `next in ${left} day${left === 1 ? "" : "s"}`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const dir = path.join(root, "private/review");
    const file = path.join(dir, "reviewed.json");
    const read = (name) => {
        try {
            return JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
        } catch {
            return null;
        }
    };

    const state = read("reviewed.json") ?? {};
    const done = process.argv.slice(2).find((arg) => arg.startsWith("--done="))?.split("=")[1];

    if (done) {
        if (!(done in CADENCE)) {
            console.error("usage: npm run review -- --done=rotation|favorites");
            process.exit(2);
        }
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(file, `${JSON.stringify({ ...state, [done]: new Date().toISOString() }, null, 4)}\n`);
        console.log(`Recorded: ${done} reviewed today.`);
    } else {
        const left = dueIn(state);
        const { currentRotation } = await import("../src/content/interests.js");
        const { entertainment } = await import("../src/content/entertainment.js");
        const draft = read("favorites.json");

        console.log(`Current Rotation (weekly): ${describe(left.rotation)}`);
        for (const item of currentRotation) console.log(`  ${item.label}: ${item.value}`);
        console.log("  Edit src/content/interests.js, or remove an entry that is no longer true.");

        console.log(`\nFavorites (monthly): ${describe(left.favorites)}`);
        for (const [label, titles] of Object.entries(entertainment)) {
            console.log(`  ${label}: ${titles.length ? titles.join("; ") : "(hidden: not chosen)"}`);
        }
        console.log(
            draft?.items?.length
                ? `  TV candidates waiting in the private draft: ${draft.items.map((i) => `${i.rank}. ${i.title}`).join("; ")}`
                : "  No TV draft. Run npm run sync with the Favorites sheet configured."
        );
        console.log("  Edit src/content/entertainment.js, then record the review.");
    }
}
