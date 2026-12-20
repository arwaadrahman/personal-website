import { favoriteGroups } from "../content";

// Plain titles chosen by the owner. Absent when there is nothing to show.
function Favorites() {
    if (!favoriteGroups.length) return null;

    return (
        <section className="pageSection syncedFeed" id="favorites" aria-labelledby="favorites-title">
            <h2 id="favorites-title">Favorites</h2>

            <ul className="syncedList">
                {favoriteGroups.map((group) => (
                    <li key={group.id}>
                        <h3 className="favoritesLabel">{group.label}</h3>
                        <ul className="favoritesList">
                            {group.titles.map((title) => (
                                <li key={title}>{title}</li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default Favorites;
