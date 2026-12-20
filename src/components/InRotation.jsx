import { musicProvider, musicSnapshot } from "../content";

const DAY = { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" };

// Knows nothing about where the ranking came from beyond `provider`. Absent until
// there is real, recent data.
function InRotation() {
    if (!musicSnapshot) return null;

    const { items, updatedAt } = musicSnapshot;

    return (
        <section className="pageSection syncedFeed" id="in-rotation" aria-labelledby="in-rotation-title">
            <h2 id="in-rotation-title">In rotation</h2>
            <p className="syncedNote">
                My most-listened artists over the month before{" "}
                <time dateTime={updatedAt}>{new Date(updatedAt).toLocaleDateString("en-US", DAY)}</time>.
            </p>

            <ol className="syncedList">
                {items.map((artist) => (
                    <li key={artist.url}>
                        <a href={artist.url} target="_blank" rel="noreferrer">
                            {artist.rank}. {artist.name}
                        </a>
                    </li>
                ))}
            </ol>

            <p className="syncedMeta">
                <a href={musicProvider.attribution.url} target="_blank" rel="noreferrer">
                    {musicProvider.attribution.label}
                </a>
                {" · "}
                <a href={musicProvider.terms.url} target="_blank" rel="noreferrer">
                    {musicProvider.terms.label}
                </a>
            </p>
        </section>
    );
}

export default InRotation;
