import { Link } from "react-router-dom";
import { currentRotation } from "../data/currentRotation";
import ItemLink from "./ItemLink";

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
                        aria-label="About Arwaad Rahman"
                    >
                        <div className="aboutIdentity">
                            <p className="tileKicker">About</p>
                            <h1>Arwaad Rahman</h1>
                        </div>
                    </Link>

                    <div className="aboutMiniLabel">In rotation</div>

                    <div className="rotationPanel">
                        <p className="tileKicker">Current Rotation</p>

                        <div className="rotationGrid">
                            {currentRotation.map((item) => (
                                <ItemLink
                                    className="rotationButton"
                                    key={item.label}
                                    href={item.href}
                                >
                                    <span>{item.label}</span>
                                    <strong>{item.value}</strong>
                                </ItemLink>
                            ))}
                        </div>
                    </div>
                </article>

                <Link className="homeTile highlightTile" to="/projects/policy-analysis">
                    <div className="projectMiniStatus statusInProgressLabel">In progress</div>
                    <div className="highlightLabel weeklyHighlightLabel">
                        Highlight of the week
                    </div>

                    <div className="tileBaseContent highlightContent">
                        <p className="tileKicker">Project</p>

                        <h2>Policy Analysis</h2>

                        <div className="highlightReveal">
                            <p>
                                A public policy analysis project using data, visualization, and
                                eventually machine learning to explore civic questions.
                            </p>

                            <div className="tagRow">
                                <span>Python</span>
                                <span>Data</span>
                                <span>Policy</span>
                                <span>Visualization</span>
                            </div>
                        </div>
                    </div>

                    <div className="tileCTA">See more</div>
                </Link>
            </section>
        </main>
    );
}

export default HomeDashboard;