// What to say about a synced feed. Worked out in the browser, so a feed can turn
// stale without a new deployment.

export const STALE_AFTER_DAYS = 60;

export function feedState(feed, now = new Date()) {
    if (!feed?.updatedAt) return "unavailable";
    if (!feed.items.length) return "empty";

    const age = now.getTime() - Date.parse(feed.updatedAt);
    return age > STALE_AFTER_DAYS * 86_400_000 ? "stale" : "ready";
}
