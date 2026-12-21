import { Link } from "react-router-dom";
import Tag, { StatusTag } from "./Tag";
import { experience, learning, showcaseProjects } from "../content";
import { projectPath } from "../content/routes";

// Compact summaries below the dashboard tiles. Everything comes from the records.
function HomeSections() {
    return (
        <div className="homeMore">
            <section className="homeSection homeSectionWide" aria-labelledby="home-projects">
                <header>
                    <h2 id="home-projects">Projects</h2>
                    <Link to="/projects">All projects</Link>
                </header>

                <ul className="homeProjectList">
                    {showcaseProjects.map((project) => (
                        <li key={project.slug}>
                            <Link to={projectPath(project.slug)}>
                                {project.highlight ? (
                                    <Tag variant="accent">{project.highlight}</Tag>
                                ) : (
                                    <StatusTag statusType={project.statusType}>
                                        {project.status}
                                    </StatusTag>
                                )}
                                <h3>{project.title}</h3>
                                <p>{project.summary}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="homeSection" aria-labelledby="home-learning">
                <header>
                    <h2 id="home-learning">Learning</h2>
                    <Link to="/learning">Learning goals</Link>
                </header>

                <ul>
                    {learning.map((entry) => (
                        <li key={entry.id}>
                            <StatusTag statusType={entry.statusType}>{entry.status}</StatusTag>
                            <h3>{entry.title}</h3>
                            {entry.progress && <p>{entry.progress}</p>}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="homeSection" aria-labelledby="home-leadership">
                <header>
                    <h2 id="home-leadership">Leadership</h2>
                    <Link to="/about">About me</Link>
                </header>

                <ul>
                    {experience
                        .filter((entry) => entry.kind === "leadership")
                        .map((entry) => (
                            <li key={entry.id}>
                                <span className="homeSectionKicker">{entry.role}</span>
                                <h3>{entry.organization}</h3>
                                {entry.highlights?.map((highlight) => (
                                    <p key={highlight}>{highlight}</p>
                                ))}
                            </li>
                        ))}
                </ul>
            </section>
        </div>
    );
}

export default HomeSections;
