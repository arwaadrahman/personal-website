import { Link } from "react-router-dom";
import { featuredProject, profile, rotationItems } from "../content";
import HomeSections from "./HomeSections";
import { projectPath } from "../content/routes";
import ItemLink from "./ItemLink";
import Tag, { StatusTag, TagList } from "./Tag";

function HomeDashboard() {
    return (
        <main className="homePage">
            <div className="backgroundFX" aria-hidden="true">
                <span className="gradientBubble bubbleOne" />
                <span className="gradientBubble bubbleTwo" />
                <span className="gradientBubble bubbleThree" />
                <span className="gradientBubble bubbleFour" />
                <span className="gradientBubble bubbleFive" />

                <span className="shootingStreak streakOne" />
                <span className="shootingStreak streakTwo" />
                <span className="shootingStreak streakThree" />
                <span className="shootingStreak streakFour" />
                <span className="shootingStreak streakFive" />
                <span className="shootingStreak streakSix" />
                <span className="shootingStreak streakSeven" />

                <span className="softRibbon ribbonOne" />
                <span className="softRibbon ribbonTwo" />
            </div>

            <section className="homeTiles" aria-label="Homepage dashboard">
                <article className="homeTile aboutTile">
                    <Link
                        className="aboutMainLink"
                        to="/about"
                        aria-label={`About ${profile.name}`}
                    >
                        <div className="aboutIdentity">
                            <p className="tileKicker">About</p>
                            <h1>{profile.name}</h1>
                        </div>
                    </Link>

                    <Tag as="div" variant="rotation" className="aboutBadge">
                        In rotation
                    </Tag>

                    <div className="rotationPanel">
                        <p className="tileKicker">Current Rotation</p>

                        <div className="rotationGrid">
                            {rotationItems.map((item) => (
                                <ItemLink
                                    className="rotationButton"
                                    key={item.id}
                                    href={item.href}
                                >
                                    <Tag>{item.label}</Tag>
                                    <strong>{item.value}</strong>
                                </ItemLink>
                            ))}
                        </div>
                    </div>
                </article>

                <Link className="homeTile highlightTile" to={projectPath(featuredProject.slug)}>
                    <div className="tileBadges">
                        <Tag variant="accent">Flagship</Tag>
                        <StatusTag statusType={featuredProject.statusType}>
                            {featuredProject.status}
                        </StatusTag>
                    </div>

                    <div className="tileBaseContent highlightContent">
                        <p className="tileKicker">Project</p>

                        <h2>{featuredProject.shortTitle}</h2>

                        <div className="highlightReveal">
                            <p>{featuredProject.summary}</p>

                            <TagList
                                items={featuredProject.tileTags ?? featuredProject.tools.slice(0, 4)}
                            />
                        </div>
                    </div>

                    <div className="tileCTA">See more</div>
                </Link>
            </section>

            <HomeSections />
        </main>
    );
}

export default HomeDashboard;