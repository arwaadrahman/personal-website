// The public-field allowlist for src/synced/*.json. The sync job checks data
// against it before writing, and the build checks the files again.

import { MUSIC_PROVIDERS } from "./musicProvider.js";

export const SCHEMA_VERSION = 1;
export const MAX_ITEMS = 25;

const UNSAFE = [
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/, // control and bidi override characters
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
    /(?<![\d/_-])\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?![\d/_-])/,
    /\b(gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/,
];

export const isSafeText = (value, max) =>
    typeof value === "string" &&
    value.trim() !== "" &&
    value.length <= max &&
    !UNSAFE.some((pattern) => pattern.test(value));

export const isDay = (value) =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value);

export const isInstant = (value) =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(value) &&
    !Number.isNaN(Date.parse(value));

// One entry per source: the fields an item may have, each with its check.
// Fields listed in `optional` may be absent. `config` is from sources.js.
// Never shown, whatever the allowlist says.
export const BLOCKED_REPOSITORIES = /\/ion[-_]?os$/i;

export const SCHEMAS = {
    music: {
        fields: {
            rank: (value) => Number.isInteger(value) && value >= 1 && value <= MAX_ITEMS,
            name: (value) => isSafeText(value, 200),
            url: (value, item, config) => Boolean(MUSIC_PROVIDERS[config?.provider]?.artistUrl.test(value)),
        },
    },
    favorites: {
        optional: ["genre"],
        fields: {
            rank: (value) => Number.isInteger(value) && value >= 1 && value <= MAX_ITEMS * 1000,
            title: (value) => isSafeText(value, 200),
            genre: (value) => isSafeText(value, 200),
            rating: (value) => Number.isFinite(value) && value > 0 && value <= 10,
        },
    },
    github: {
        fields: {
            repo: (value, item, config) =>
                Boolean(config?.repositories.includes(value)) && !BLOCKED_REPOSITORIES.test(value),
            sha: (value) => /^[0-9a-f]{7}$/.test(value),
            date: isDay,
            commits: (value) => Number.isInteger(value) && value > 0 && value <= 1000,
            url: (value, item) => value === `https://github.com/${item.repo}/commit/${item.sha}`,
        },
    },
    letterboxd: {
        optional: ["year", "rating", "url"],
        fields: {
            title: (value) => isSafeText(value, 200),
            year: (value) => Number.isInteger(value) && value >= 1870 && value <= 2100,
            watchedDate: isDay,
            rating: (value) => value >= 0.5 && value <= 5 && Number.isInteger(value * 2),
            url: (value, item, config) =>
                new RegExp(`^https://letterboxd\\.com/${config?.username}/film/[a-z0-9-]+/(\\d+/)?$`).test(value),
        },
    },
};

export function itemErrors(source, item, config) {
    const schema = SCHEMAS[source];
    if (!schema) return [`unknown source "${source}"`];
    if (item === null || typeof item !== "object" || Array.isArray(item)) return ["must be an object"];

    const errors = [];

    for (const key of Object.keys(item)) {
        if (!(key in schema.fields)) errors.push(`${key}: is not an allowed field`);
    }

    for (const [key, check] of Object.entries(schema.fields)) {
        if (item[key] === undefined) {
            if (!schema.optional?.includes(key)) errors.push(`${key}: is required`);
        } else if (!check(item[key], item, config)) {
            errors.push(`${key}: is not valid`);
        }
    }

    return errors;
}

export function feedErrors(source, feed, config) {
    if (!feed || typeof feed !== "object") return ["must be an object"];

    const errors = [];
    const keys = Object.keys(feed).sort().join();

    if (keys !== "items,schemaVersion,source,updatedAt") errors.push(`unexpected shape: ${keys}`);
    if (feed.source !== source) errors.push("source: does not match the file");
    if (feed.schemaVersion !== SCHEMA_VERSION) errors.push("schemaVersion: is not supported");
    if (feed.updatedAt !== null && !isInstant(feed.updatedAt)) errors.push("updatedAt: is not valid");
    if (!Array.isArray(feed.items) || feed.items.length > MAX_ITEMS) {
        return [...errors, `items: must be an array of at most ${MAX_ITEMS}`];
    }

    feed.items.forEach((item, index) => {
        for (const error of itemErrors(source, item, config)) errors.push(`items[${index}].${error}`);
    });

    return errors;
}
