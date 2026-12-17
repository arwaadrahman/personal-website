import { Link, useParams } from "react-router-dom";
import { projects } from "../data/projects";

// Maps a project's statusType to its frame class, label class and the status-specific
// note shown below the summary. A statusType that is not listed here (a new or
// misspelled value) gets the neutral treatment and no note, rather than being
// mislabeled as one of the known states.
const STATUS_STYLES = {
    "in-progress": {
        frame: "projectInProgress",
        label: "statusInProgressLabel",
        direction: {
            heading: "What I am working on",
            copy: "This project is actively being developed. As the work becomes more complete, I will add concrete results, screenshots, implementation decisions, and a short reflection on what I learned.",
        },
    },
    planned: {
        frame: "projectPlanned",
        label: "statusPlannedLabel",
        direction: {
            heading: "Planned direction",
            copy: "This is a project I intend to develop as I build the relevant technical skills. It is listed here as planned work rather than as a completed portfolio piece.",
        },
    },
};

const NEUTRAL_STATUS_STYLE = { frame: "projectNeutral", label: "statusNeutralLabel", direction: null };

function ProjectPage() {
    const { projectSlug } = useParams();
    const project = projects.find((item) => item.slug === projectSlug);

    if (!project) {
        return (
            <main className="contentPage">
                <section className="pagePanel">
                    <p className="eyebrow">Project not found</p>
                    <h1>That project does not exist yet.</h1>

                    <Link className="pageButton" to="/">
                        Back home
                    </Link>
                </section>
            </main>
        );
    }

    const {
        frame: projectStatusClass,
        label: labelStatusClass,
        direction,
    } = STATUS_STYLES[project.statusType] ?? NEUTRAL_STATUS_STYLE;

    return (
        <main className="contentPage">
            <section className={`projectFrame ${projectStatusClass}`}>
                <div className="projectPageInner">
                    <div className="projectStatusBanner">
                        <span className={labelStatusClass}>{project.status}</span>
                    </div>

                    <p className="eyebrow">Project</p>

                    <h1>{project.title}</h1>

                    <p className="pageLead">{project.details}</p>

                    <div className="tagRow pageTags">
                        {project.tools.map((tool) => (
                            <span key={tool}>{tool}</span>
                        ))}
                    </div>

                    {direction && (
                        <div className="pageSection">
                            <h2>{direction.heading}</h2>
                            <p>{direction.copy}</p>
                        </div>
                    )}

                    <Link className="pageButton" to="/">
                        Back to homepage
                    </Link>
                </div>
            </section>
        </main>
    );
}

export default ProjectPage;
