// The only artist fields that leave the server, checked there and again in the
// browser. Spotify data is fetched on demand and never stored in this repository.

export const ARTIST_LIMIT = 5;

const PROFILE = /^https:\/\/open\.spotify\.com\/artist\/[A-Za-z0-9]{22}$/;
const ARTWORK = /^https:\/\/[a-z0-9-]+\.(scdn\.co|spotifycdn\.com)\/image\/[A-Za-z0-9]+$/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/;

export function cleanArtists(list) {
    if (!Array.isArray(list)) return [];

    return list
        .filter(
            (artist) =>
                typeof artist?.name === "string" &&
                artist.name.trim() !== "" &&
                artist.name.length <= 200 &&
                !CONTROL.test(artist.name) &&
                PROFILE.test(artist.url)
        )
        .slice(0, ARTIST_LIMIT)
        .map(({ name, url, image }) => ({ name, url, ...(ARTWORK.test(image) && { image }) }));
}
