import { recentFilms, syncSources } from "../content";
import SyncedFeed from "./SyncedFeed";

const stars = (rating) => "★".repeat(Math.floor(rating)) + (rating % 1 ? "½" : "");

function renderFilm(film) {
    const name = film.year ? `${film.title} (${film.year})` : film.title;

    return (
        <>
            {film.url ? (
                <a href={film.url} target="_blank" rel="noreferrer">
                    {name}
                </a>
            ) : (
                <span>{name}</span>
            )}
            <span className="syncedDetail">
                Watched <time dateTime={film.watchedDate}>{film.watchedDate}</time>
                {film.rating && (
                    <span className="filmRating" role="img" aria-label={`Rated ${film.rating} out of 5`}>
                        {stars(film.rating)}
                    </span>
                )}
            </span>
        </>
    );
}

function RecentFilms() {
    return (
        <SyncedFeed
            id="recent-films"
            title="Recently watched"
            feed={recentFilms}
            emptyText="No recent diary entries."
            itemKey={(film) => `${film.watchedDate} ${film.url ?? film.title}`}
            renderItem={renderFilm}
            source={{
                label: "Film diary on Letterboxd",
                url: `https://letterboxd.com/${syncSources.letterboxd.username}/`,
            }}
        />
    );
}

export default RecentFilms;
