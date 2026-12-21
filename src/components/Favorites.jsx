import { favoriteGroups } from "../content";

// Plain titles chosen by the owner, one card per category, in the same card style as
// the other About cards. Absent when there is nothing to show.
function Favorites() {
    if (!favoriteGroups.length) return null;

    return (
        <section className="pageSection" id="favorites" aria-labelledby="favorites-title">
            <h2 id="favorites-title">Favorites</h2>

            <div className="aboutSnapshotGrid favoritesGrid">
                {favoriteGroups.map((group) => (
                    <section className="favoritesCard" key={group.id}>
                        <h3 className="favoritesLabel">{group.label}</h3>

                        <ul className="favoritesList">
                            {group.titles.map((title) => (
                                <li key={title}>{title}</li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </section>
    );
}

export default Favorites;
