// Reads the owner's recent top artists. Credentials come from server-side
// environment variables. Results live only in short-lived caches: this module's
// memory and the CDN. Nothing is written to disk or to the repository.

import { ARTIST_LIMIT, cleanArtists } from "../src/content/spotifyArtists.js";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const TOP_URL = `https://api.spotify.com/v1/me/top/artists?time_range=short_term&limit=${ARTIST_LIMIT}`;
const TIMEOUT_MS = 8000;

export const CDN_SECONDS = { ready: 21600, empty: 21600, unconfigured: 300, unavailable: 300 };
const MEMORY_SECONDS = 600;
const MAX_BACKOFF_SECONDS = 86400;

class SpotifyError extends Error {
    constructor(message, retryAfter) {
        super(message);
        this.retryAfter = retryAfter;
    }
}

async function request(fetchImpl, url, options) {
    let response;
    try {
        response = await fetchImpl(url, { ...options, redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
        throw new SpotifyError(error.name === "TimeoutError" ? "timed out" : "request failed");
    }

    if (response.status === 429) {
        throw new SpotifyError("rate limited", Number(response.headers.get("retry-after")) || undefined);
    }

    let body;
    try {
        body = await response.json();
    } catch {
        throw new SpotifyError(`HTTP ${response.status}, not JSON`);
    }

    return { status: response.status, body };
}

export function createTopArtists({ env = process.env, fetchImpl = fetch, now = () => Date.now(), log = console.error } = {}) {
    let memory;
    let rotated; // Spotify may replace a refresh token; it cannot be persisted here.

    async function accessToken() {
        const basic = Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString("base64");
        const { status, body } = await request(fetchImpl, TOKEN_URL, {
            method: "POST",
            headers: { authorization: `Basic ${basic}` },
            body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: rotated ?? env.SPOTIFY_REFRESH_TOKEN }),
        });

        if (body.error === "invalid_grant") throw new SpotifyError("refresh token expired or revoked; authorize again");
        if (status !== 200 || typeof body.access_token !== "string") throw new SpotifyError(`token request failed (HTTP ${status})`);
        if (body.refresh_token) {
            rotated = body.refresh_token;
            log("spotify: the refresh token was replaced; run the authorization script again");
        }

        return body.access_token;
    }

    async function load() {
        const top = async () =>
            request(fetchImpl, TOP_URL, { headers: { authorization: `Bearer ${await accessToken()}` } });

        let result = await top();
        if (result.status === 401) result = await top(); // one retry with a fresh token

        if (result.status !== 200 || !Array.isArray(result.body.items)) {
            throw new SpotifyError(`top artists request failed (HTTP ${result.status})`);
        }

        const artists = cleanArtists(
            result.body.items.map((item) => ({
                name: item?.name,
                url: item?.external_urls?.spotify,
                // Spotify lists sizes largest first; the middle one suits a card.
                image: (item?.images?.[1] ?? item?.images?.[0])?.url,
            }))
        );
        if (result.body.items.length && !artists.length) throw new SpotifyError("no artist passed validation");

        return { state: artists.length ? "ready" : "empty", artists, fetchedAt: new Date(now()).toISOString() };
    }

    return async function topArtists() {
        if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET || !env.SPOTIFY_REFRESH_TOKEN) {
            return { body: { state: "unconfigured", artists: [] }, cacheSeconds: CDN_SECONDS.unconfigured };
        }

        if (!memory || now() >= memory.until) {
            const entry = { until: Infinity };
            entry.result = load().then(
                (body) => {
                    entry.until = now() + MEMORY_SECONDS * 1000;
                    return { body, cacheSeconds: CDN_SECONDS[body.state] };
                },
                (error) => {
                    const wait = Math.min(Math.max(error.retryAfter ?? 0, CDN_SECONDS.unavailable), MAX_BACKOFF_SECONDS);
                    entry.until = now() + wait * 1000;
                    // Only our own messages, which never contain a token or response body.
                    log(`spotify: ${error instanceof SpotifyError ? error.message : "unexpected error"}`);
                    return { body: { state: "unavailable", artists: [] }, cacheSeconds: wait };
                }
            );
            memory = entry;
        }

        return memory.result;
    };
}
