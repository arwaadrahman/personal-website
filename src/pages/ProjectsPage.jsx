import { Link } from "react-router-dom";
import RecentCommits from "../components/RecentCommits";
import { projectStatusStyle } from "../components/projectStatusStyle";
import { otherProjects, showcaseProjects } from "../content";
import { projectPath } from "../content/routes";

function Status({ project }) {
    return (
        <p className="cardStatus">
            <span className={projectStatusStyle(project.statusType).label}>{project.status}</span>
            {project.stage && <span className="stagePill">{project.stage}</span>}
        </p>
    );
}

// A short, labelled sample, so planned work is never mistaken for working features.
function Highlights({ project }) {
    const implemented = project.features?.implemented;
    const items = implemented ?? project.features?.planned;

    if (!items?.length) {
        return null;
    }

    return (
        <div className="showcaseFeatures">
            <h3>{implemented ? "Working today" : "Planned"}</h3>
            <ul className="pageList">
                {items.slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                ))}
            </ul>
        </div>
    );
}

function Showcase({ project }) {
    return (
        <article className={`pagePanel showcaseCard ${project.featured ? "showcaseFlagship" : ""}`}>
            <div className="showcaseText">
                <Status project={project} />

                <p className="eyebrow">{project.highlight ?? "Project"}</p>

                <h2>{project.title}</h2>

                <p className="showcaseSummary">{project.summary}</p>

                <ul className="tagRow pageTags" aria-label="Technology">
                    {project.tools.slice(0, 6).map((tool) => (
                        <li key={tool}>
                            <span>{tool}</span>
                        </li>
                    ))}
                </ul>

                <Link className="pageButton" to={projectPath(project.slug)}>
                    Read the {project.title} case study
                </Link>
            </div>

            <div className="showcaseAside">
                {project.featured && project.architecture && (
                    <ol className="stackStrip" aria-label={`${project.title} layers`}>
                        {project.architecture.layers.map((layer) => (
                            <li key={layer.name}>
                                <strong>{layer.name}</strong>
                                <span>{layer.technology}</span>
                            </li>
                        ))}
                    </ol>
                )}

                <Highlights project={project} />
            </div>
        </article>
    );
}

function ProjectsPage() {
    return (
        <main className="contentPage projectsPage">
            <section className="pagePanel">
                <p className="eyebrow">Projects</p>

                <h1>Projects</h1>

                <p className="pageLead">
                    Software and data work, from what I am building now to ideas I have
                    planned. Each page separates what works from what does not yet.
                </p>
            </section>

            <div className="showcaseGrid">
                {showcaseProjects.map((project) => (
                    <Showcase project={project} key={project.slug} />
                ))}
            </div>

            <section className="pagePanel moreProjects" aria-labelledby="more-projects">
                <h2 id="more-projects">Smaller projects</h2>

                <ul>
                    {otherProjects.map((project) => (
                        <li key={project.slug}>
                            <Link to={projectPath(project.slug)}>
                                <strong>{project.title}</strong>
                                <span className="moreStatus">{project.status}</span>
                                <span>{project.summary}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="pagePanel syncedPanel">
                <RecentCommits />
            </div>
        </main>
    );
}

export default ProjectsPage;
