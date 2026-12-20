// Film diary entries from the account's public RSS feed. Only the fields below are
// read; review text, poster images and all other markup are discarded.

import { isDay, itemErrors } from "../../../src/content/syncedSchema.js";
import { fetchText, SyncError } from "../framework.js";

const KEEP = 5;
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decode = (value) =>
    value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
        if (entity[0] !== "#") return ENTITIES[entity.toLowerCase()] ?? match;

        const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
        return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    });

function field(xml, tag) {
    const found = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`));
    return found ? decode(found[1]).trim() : undefined;
}

export function parseFeed(xml, config) {
    // Descriptions hold free-form HTML, which must not be mistaken for fields.
    const text = xml.replace(/<description>\s*(<!\[CDATA\[[\s\S]*?\]\]>)?[^<]*<\/description>/g, "");

    if (!/<rss[\s>]/.test(text) || !/<\/channel>\s*<\/rss>\s*$/.test(text)) {
        throw new SyncError("response is not a complete RSS feed");
    }

    const films = [];
    let rejected = 0;

    for (const [, entry] of text.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
        // Diary entries only: lists and other posts have different ids.
        if (!/^letterboxd-(watch|review)-\d+$/.test(field(entry, "guid") ?? "")) continue;

        const watchedDate = field(entry, "letterboxd:watchedDate");
        if (watchedDate === undefined) continue; // a review with no diary date

        const year = field(entry, "letterboxd:filmYear");
        const rating = field(entry, "letterboxd:memberRating");
        const url = field(entry, "link");
        const film = {
            title: field(entry, "letterboxd:filmTitle"),
            ...(year && { year: Number(year) }),
            watchedDate,
            ...(rating && { rating: Number(rating) }),
            ...(url && { url }),
        };

        if (itemErrors("letterboxd", film, config).length || !isDay(watchedDate)) rejected += 1;
        else films.push(film);
    }

    if (rejected && !films.length) throw new SyncError("no diary entry passed validation");

    films.sort((a, b) => b.watchedDate.localeCompare(a.watchedDate));

    return {
        items: films.slice(0, KEEP),
        warnings: rejected ? [`${rejected} entries failed validation and were skipped`] : [],
    };
}

export const letterboxd = {
    name: "letterboxd",
    async collect({ config, fetchImpl }) {
        const xml = await fetchText(`https://letterboxd.com/${config.username}/rss/`, {
            fetchImpl,
            accept: "application/rss+xml",
        });

        return parseFeed(xml, config);
    },
};
