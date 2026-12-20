// What to say about a synced feed. Age is not a fault: records that have not
// changed are still current. Whether syncing works is an operational matter
// (scripts/sync/report.js) and is never published.

export function feedState(feed) {
    if (!feed?.updatedAt) return "unavailable";
    return feed.items.length ? "ready" : "empty";
}
