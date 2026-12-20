// Whether there is a snapshot worth showing. A monthly ranking that has missed two
// refreshes is outdated and is hidden rather than passed off as recent.

export const MAX_AGE_DAYS = 70;

export function showSnapshot(feed, now = new Date()) {
    if (!feed?.updatedAt || !feed.items.length) return false;
    return now.getTime() - Date.parse(feed.updatedAt) <= MAX_AGE_DAYS * 86_400_000;
}
