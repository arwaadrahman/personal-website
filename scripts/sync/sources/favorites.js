// The "TV Shows" tab of the owner's private Favorites sheet, read as a service
// account with the read-only Sheets scope, using either a short-lived access token
// (keyless) or a JSON key. Only the three columns below are requested. The sheet ID
// and credential come from the environment and are never written or printed.
// Setup: docs/favorites-setup.md.

import crypto from "node:crypto";
import fs from "node:fs";

import { itemErrors, SCHEMAS } from "../../../src/content/syncedSchema.js";
import { fetchText, SyncError } from "../framework.js";

const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://sheets.googleapis.com/v4/spreadsheets";
const COLUMNS = { title: "Content", genre: "Genre", rating: "Personal Rating" };
const LAST_ROW = 2000;

const keyText = (env) =>
    env.GOOGLE_SERVICE_ACCOUNT_KEY ||
    (env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE && fs.readFileSync(env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE, "utf8"));

function signedAssertion(env, now) {
    try {
        const { client_email: issuer, private_key: privateKey } = JSON.parse(keyText(env));
        const issued = Math.floor(now.getTime() / 1000);
        const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
        const claims = { iss: issuer, scope: SCOPE, aud: TOKEN_URL, iat: issued, exp: issued + 600 };
        const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode(claims)}`;

        return `${unsigned}.${crypto.sign("RSA-SHA256", Buffer.from(unsigned), privateKey).toString("base64url")}`;
    } catch {
        // The underlying message could quote the key.
        throw new SyncError("the service account key could not be read");
    }
}

async function getJson(url, options) {
    try {
        return JSON.parse(await fetchText(url, { accept: "application/json", ...options }));
    } catch (error) {
        if (error instanceof SyncError) throw error;
        throw new SyncError("response is not JSON");
    }
}

const columnLetter = (index) =>
    (index >= 26 ? columnLetter(Math.floor(index / 26) - 1) : "") + String.fromCharCode(65 + (index % 26));

const cell = (value) => String(value ?? "").trim();

// Tidies spacing only: "Drama ,  Crime" becomes "Drama, Crime".
const tidyGenre = (value) => cell(value).replace(/\s+/g, " ").replace(/ ?,[ ,]*/g, ", ").replace(/^, |, $/g, "").trim();

// Highest personal rating first, then title. Equal ratings share a rank.
export function rank(rows, config) {
    const hidden = new Set((config.hidden ?? []).map((title) => title.toLowerCase()));
    const best = new Map();
    let rejected = 0;
    let omitted = 0;

    for (const row of rows) {
        const title = cell(row.title);
        const rating = cell(row.rating) === "" ? NaN : Number(row.rating);

        // A blank title or rating means the show is not ranked; that is not an error.
        if (!title || cell(row.rating) === "" || hidden.has(title.toLowerCase())) continue;

        // Genre is optional: an unusable one is left out rather than losing the show.
        const genre = tidyGenre(row.genre);
        const usable = genre && SCHEMAS.favorites.fields.genre(genre);
        if (genre && !usable) omitted += 1;
        const entry = { rank: 1, title, ...(usable && { genre }), rating };

        if (itemErrors("favorites", entry, config).length) {
            rejected += 1;
            continue;
        }

        const key = title.toLowerCase();
        if (!best.has(key) || best.get(key).rating < rating) best.set(key, entry);
    }

    const sorted = [...best.values()].sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title, "en"));
    sorted.forEach((entry, i) => {
        entry.rank = i && sorted[i - 1].rating === entry.rating ? sorted[i - 1].rank : i + 1;
    });

    return { items: sorted.slice(0, config.limit), rejected, omitted };
}

export const favorites = {
    name: "favorites",

    configured: (env) =>
        Boolean(
            env.FAVORITES_SHEET_ID &&
                (env.GOOGLE_ACCESS_TOKEN || env.GOOGLE_SERVICE_ACCOUNT_KEY || env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE)
        ),

    async collect({ config, fetchImpl, now, env = process.env }) {
        const id = env.FAVORITES_SHEET_ID;
        if (!/^[A-Za-z0-9_-]{20,100}$/.test(id)) throw new SyncError("FAVORITES_SHEET_ID is not a sheet ID");

        const accessToken =
            env.GOOGLE_ACCESS_TOKEN ||
            (
                await getJson(TOKEN_URL, {
                    fetchImpl,
                    method: "POST",
                    body: new URLSearchParams({
                        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
                        assertion: signedAssertion(env, now),
                    }),
                })
            ).access_token;
        const headers = { authorization: `Bearer ${accessToken}` };
        const tab = `'${config.sheetName.replaceAll("'", "''")}'`;
        const read = (path) => getJson(`${API}/${id}/values${path}`, { fetchImpl, headers });

        const first = await read(`/${encodeURIComponent(`${tab}!1:1`)}`);
        const names = (first.values?.[0] ?? []).map((name) => cell(name).toLowerCase());
        const keys = Object.keys(COLUMNS);
        const ranges = keys.map((key) => {
            const index = names.indexOf(COLUMNS[key].toLowerCase());
            if (index < 0) throw new SyncError(`the tab has no "${COLUMNS[key]}" column`);
            return `${tab}!${columnLetter(index)}2:${columnLetter(index)}${LAST_ROW}`;
        });

        const query = new URLSearchParams({ majorDimension: "COLUMNS", valueRenderOption: "UNFORMATTED_VALUE" });
        ranges.forEach((range) => query.append("ranges", range));
        const data = await read(`:batchGet?${query}`);
        if (data.valueRanges?.length !== keys.length) throw new SyncError("sheet response has an unexpected shape");

        const columns = data.valueRanges.map((range) => range.values?.[0] ?? []);
        const length = Math.max(...columns.map((column) => column.length));
        const rows = Array.from({ length }, (_, i) =>
            Object.fromEntries(keys.map((key, c) => [key, columns[c][i]]))
        );

        const { items, rejected, omitted } = rank(rows, config);
        if (rejected && !items.length) throw new SyncError("no row passed validation");

        const warnings = [];
        if (rejected) warnings.push(`${rejected} rows failed validation and were skipped`);
        if (omitted) warnings.push(`${omitted} genres were unusable and were left out`);

        return { items, warnings };
    },
};
