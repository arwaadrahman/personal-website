// A list filled by the sync job. It says plainly when there is nothing to show or
// the records may be old. The data ships with the page, so there is no loading state.

const DAY = { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" };
const formatDay = (value) => new Date(value).toLocaleDateString("en-US", DAY);

function SyncedFeed({ id, title, feed, emptyText, itemKey, renderItem, source }) {
    const { state, updatedAt, items } = feed;

    return (
        <section className="pageSection syncedFeed" id={id} data-state={state} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{title}</h2>

            {state === "unavailable" && <p className="syncedNote">Not available right now.</p>}
            {state === "empty" && <p className="syncedNote">{emptyText}</p>}

            {items.length > 0 && (
                <ul className="syncedList">
                    {items.map((item) => (
                        <li key={itemKey(item)}>{renderItem(item)}</li>
                    ))}
                </ul>
            )}

            <p className="syncedMeta">
                {updatedAt && <>Last changed <time dateTime={updatedAt}>{formatDay(updatedAt)}</time>. </>}
                {state === "stale" && <strong>This may be out of date. </strong>}
                <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                </a>
            </p>
        </section>
    );
}

export default SyncedFeed;
