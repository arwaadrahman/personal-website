import { useEffect, useState } from "react";
import { cleanArtists } from "../content/spotifyArtists";

const ENDPOINT = "/api/spotify-top-artists";
const NOTES = {
    loading: "Loading.",
    empty: "No listening to show for this period.",
    unconfigured: "Not connected yet.",
    unavailable: "Not available right now.",
};

// Anything other than the expected JSON (the local dev server, say, which has no
// functions) counts as unavailable.
async function load(signal) {
    const response = await fetch(ENDPOINT, { signal });
    if (!response.ok) throw new Error("request failed");

    const { state, artists, fetchedAt } = await response.json();
    const clean = cleanArtists(artists);

    if (state === "ready" && clean.length) return { state, artists: clean, fetchedAt };
    return { state: state === "empty" || state === "unconfigured" ? state : "unavailable", artists: [] };
}

function TopArtists() {
    const [{ state, artists, fetchedAt }, setData] = useState({ state: "loading", artists: [] });

    useEffect(() => {
        const controller = new AbortController();

        load(controller.signal).then(setData, () => {
            if (!controller.signal.aborted) setData({ state: "unavailable", artists: [] });
        });
        return () => controller.abort();
    }, []);

    const refreshed = new Date(fetchedAt ?? "");

    return (
        <section className="pageSection syncedFeed" id="top-artists" data-state={state} aria-labelledby="top-artists-title">
            <h2 id="top-artists-title">In rotation</h2>
            <p className="syncedNote">My recent top artists on Spotify, from roughly the last four weeks.</p>

            {NOTES[state] && (
                <p className="syncedNote artistState" role="status">
                    {NOTES[state]}
                </p>
            )}

            {artists.length > 0 && (
                <>
                    <ol className="syncedList artistList">
                        {artists.map((artist) => (
                            <li key={artist.url}>
                                {/* Spotify requires artwork to be shown whole and unaltered. */}
                                {artist.image && (
                                    <img src={artist.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                                )}
                                <a href={artist.url} target="_blank" rel="noreferrer">
                                    <strong>{artist.name}</strong>
                                    <span className="syncedDetail">Open Spotify</span>
                                </a>
                            </li>
                        ))}
                    </ol>

                    <p className="syncedMeta spotifyAttribution">
                        <img className="spotifyLogoLight" src="/spotify/logo-black.svg" alt="Spotify" width="88" height="24" />
                        <img className="spotifyLogoDark" src="/spotify/logo-white.svg" alt="Spotify" width="88" height="24" />
                        <span>
                            Artist names and images are supplied by Spotify.
                            {!Number.isNaN(refreshed.getTime()) &&
                                ` Refreshed ${refreshed.toLocaleDateString("en-US", { dateStyle: "medium" })}.`}
                        </span>
                    </p>
                </>
            )}
        </section>
    );
}

export default TopArtists;
