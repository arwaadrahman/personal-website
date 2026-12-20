// The site's only server function: a read-only GET with no parameters.

import { createTopArtists } from "../server/spotify.js";

const topArtists = createTopArtists();

export default async function handler(request, response) {
    response.setHeader("X-Content-Type-Options", "nosniff");

    // A query string would be a new CDN cache key, so it is refused before any
    // call to Spotify.
    if (request.method !== "GET" || request.url.includes("?")) {
        response.setHeader("Allow", "GET");
        response.setHeader("Cache-Control", "no-store");
        response.statusCode = request.method === "GET" ? 400 : 405;
        response.end();
        return;
    }

    const { body, cacheSeconds } = await topArtists();

    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.setHeader("Cache-Control", `public, max-age=0, s-maxage=${cacheSeconds}`);
    response.statusCode = 200;
    response.end(JSON.stringify(body));
}
