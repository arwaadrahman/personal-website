import { favoriteShows, syncSources } from "../content";
import SyncedFeed from "./SyncedFeed";

function renderShow(show) {
    return (
        <>
            <span>
                {show.rank}. {show.title}
            </span>
            <span className="syncedDetail">
                {show.genre && `${show.genre} · `}My rating {show.rating}
            </span>
        </>
    );
}

function FavoriteShows() {
    return (
        <SyncedFeed
            id="favorite-shows"
            title={`Top ${syncSources.favorites.limit} TV shows`}
            feed={favoriteShows}
            emptyText="No rated shows yet."
            itemKey={(show) => show.title}
            renderItem={renderShow}
        />
    );
}

export default FavoriteShows;
