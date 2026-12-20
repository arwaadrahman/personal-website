import { experience, profile, rotationItems } from "../content";
import FavoriteShows from "../components/FavoriteShows";
import InRotation from "../components/InRotation";
import ItemLink from "../components/ItemLink";
import RecentFilms from "../components/RecentFilms";

function AboutPage() {
    return (
        <main className="contentPage">
            <section className="pagePanel aboutPagePanel">
                <div className="aboutProfileLayout">
                    <div className="profilePhotoSlot">
                        <img
                            src={profile.photo.src}
                            alt={profile.photo.alt}
                            width={profile.photo.width}
                            height={profile.photo.height}
                            decoding="async"
                        />
                    </div>

                    <div className="aboutIntro">
                        <p className="eyebrow">About</p>

                        <h1>{profile.name}</h1>

                        <p className="pageLead">{profile.intro}</p>
                    </div>
                </div>

                <div className="pageSection firstAboutSection">
                    <h2>Current rotation</h2>

                    <p>{profile.rotationIntro}</p>

                    <div className="aboutRotationGrid">
                        {rotationItems.map((item) => (
                            <ItemLink
                                className="aboutRotationCard"
                                key={item.id}
                                href={item.href}
                            >
                                {item.coverStyle === "status" ? (
                                    <div className="statusCoverFrame">
                                        <span className="rotationStatusPill">{item.coverLabel}</span>
                                    </div>
                                ) : (
                                    <div className="coverFrame">
                                        <img
                                            src={item.cover.src}
                                            alt={`${item.value} cover`}
                                            width={item.cover.width}
                                            height={item.cover.height}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                )}

                                <div>
                                    <span>{item.label}</span>
                                    <strong>{item.value}</strong>
                                </div>
                            </ItemLink>
                        ))}
                    </div>
                </div>

                <InRotation />

                <RecentFilms />

                <FavoriteShows />

                <div className="aboutSnapshotGrid">
                    {profile.snapshot.map((block) => (
                        <div key={block.id}>
                            <span>{block.label}</span>
                            <strong>{block.headline}</strong>
                            <p>{block.body}</p>
                        </div>
                    ))}
                </div>

                {experience.length > 0 && (
                    <section className="pageSection" id="leadership">
                        <h2>Leadership and experience</h2>

                        <ul className="experienceList">
                            {experience.map((entry) => (
                                <li key={entry.id}>
                                    <h3>
                                        {entry.role}, {entry.organization}
                                    </h3>
                                    <p>{entry.summary}</p>
                                    {entry.highlights?.map((highlight) => (
                                        <p className="experienceHighlight" key={highlight}>
                                            {highlight}
                                        </p>
                                    ))}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <div className="pageSection">
                    <h2>More about me</h2>

                    <p>{profile.more}</p>
                </div>
            </section>
        </main>
    );
}

export default AboutPage;
