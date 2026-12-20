// Last.fm adapter: the account's most played artists over the last month, from the
// public user.getTopArtists method. Play counts and images are discarded. The key
// and username come from the environment and are never written or printed.

import { fetchText, SyncError } from "../framework.js";

const API = "https://ws.audioscrobbler.com/2.0/";
const MESSAGES = {
    6: "Last.fm does not recognise the username",
    10: "Last.fm rejected the API key",
    17: "the account's listening data is private",
    26: "Last.fm has suspended the API key",
    29: "rate limited; try again later",
};

export const lastfm = {
    configured: (env) => Boolean(env.LASTFM_API_KEY && env.LASTFM_USERNAME),

    async topArtists({ limit, env, fetchImpl }) {
        const query = new URLSearchParams({
            method: "user.gettopartists",
            user: env.LASTFM_USERNAME,
            api_key: env.LASTFM_API_KEY,
            period: "1month",
            limit: String(limit),
            format: "json",
        });
        // Error statuses carry a JSON code that says what went wrong.
        const text = await fetchText(`${API}?${query}`, {
            fetchImpl,
            accept: "application/json",
            readStatuses: [400, 403, 404],
        });

        let body;
        try {
            body = JSON.parse(text);
        } catch {
            throw new SyncError("response is not JSON");
        }

        // Only our own wording is reported: the service's messages can quote input.
        if (body?.error) throw new SyncError(MESSAGES[body.error] ?? `Last.fm error ${Number(body.error)}`);

        // A lone result can arrive as an object rather than a list.
        const found = body?.topartists?.artist;
        const artists = found && !Array.isArray(found) && found.name ? [found] : found;
        if (!Array.isArray(artists)) throw new SyncError("response has an unexpected shape");

        return artists.map((artist) => ({ name: artist?.name, url: artist?.url }));
    },
};
