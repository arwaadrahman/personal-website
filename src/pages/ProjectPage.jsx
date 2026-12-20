import { Link, useParams } from "react-router-dom";
import ArchitectureDiagram from "../components/ArchitectureDiagram";
import ItemLink from "../components/ItemLink";
import { projectStatusStyle } from "../components/projectStatusStyle";
import { findProject } from "../content";

const FEATURE_GROUPS = [
    { key: "implemented", heading: "Implemented" },
    { key: "planned", heading: "Planned" },
];

const anchor = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function BulletList({ items }) {
    return (
        <ul className="pageList">
            {items.map((item) => (
                <li key={item}>{item}</li>
            ))}
        </ul>
    );
}

function CaseStudyBlock({ block }) {
    return (
        <>
            {block.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
            ))}
            {block.bullets && <BulletList items={block.bullets} />}
            {block.items && (
                <div className="challengeGrid">
                    {block.items.map((item) => (
                        <div key={item.title}>
                            <h3>{item.title}</h3>
                            <p>{item.text}</p>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

// The page body as an ordered list of { heading, body }, so the jump list and
// the sections cannot disagree.
function sectionsFor(project) {
    const [overview, ...studies] = project.caseStudy ?? [];
    const featureGroups = FEATURE_GROUPS.filter(({ key }) => project.features?.[key]?.length);
    const study = (block) => ({ heading: block.heading, body: <CaseStudyBlock block={block} /> });

    return [
        project.statusNote && {
            heading: project.statusNote.heading,
            body: <p>{project.statusNote.body}</p>,
        },
        overview && study(overview),
        project.architecture && {
            heading: "System architecture",
            body: (
                <ArchitectureDiagram architecture={project.architecture} title={project.title} />
            ),
        },
        ...studies.map(study),
        featureGroups.length > 0 && {
            heading: "Features",
            body: (
                <div className="featureColumns">
                    {featureGroups.map(({ key, heading }) => (
                        <div className={`featureColumn feature-${key}`} key={key}>
                            <h3>{heading}</h3>
                            <BulletList items={project.features[key]} />
                        </div>
                    ))}
                </div>
            ),
        },
        project.milestones?.length > 0 && {
            heading: "Development milestones",
            body: (
                <>
                    <ol className="timeline">
                        {project.milestones.map((entry) => (
                            <li key={`${entry.date} ${entry.title}`}>
                                <time dateTime={entry.date}>{entry.date}</time>
                                <h3>{entry.title}</h3>
                                <p>{entry.summary}</p>
                            </li>
                        ))}
                    </ol>
                    <p className="sectionNote">Dates are from the repository’s commit history.</p>
                </>
            ),
        },
        project.journal?.length > 0 && {
            heading: "Development journal",
            body: project.journal.map((entry) => (
                <article key={`${entry.date} ${entry.title}`}>
                    <h3>{entry.title}</h3>
                    <time dateTime={entry.date}>{entry.date}</time>
                    {entry.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                    ))}
                </article>
            )),
        },
        // Omitted entirely until there are real images to show.
        project.media?.length > 0 && {
            heading: "Screenshots and diagrams",
            body: project.media.map((item) => (
                <figure className="projectFigure" key={item.src}>
                    <img
                        src={item.src}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                        decoding="async"
                    />
                    {item.caption && <figcaption>{item.caption}</figcaption>}
                </figure>
            )),
        },
    ].filter(Boolean);
}

function ProjectLinks({ links }) {
    return (
        <div className="projectLinks">
            {links.map((link) =>
                // Files in public/ (a PDF, say) are not router routes.
                link.url.startsWith("/") && /\.[a-z0-9]+$/i.test(link.url) ? (
                    <a className="pageButton" href={link.url} key={link.url}>
                        {link.label}
                    </a>
                ) : (
                    <ItemLink className="pageButton" href={link.url} key={link.url}>
                        {link.label}
                    </ItemLink>
                )
            )}
        </div>
    );
}

function ProjectPage() {
    const { projectSlug } = useParams();
    const project = findProject(projectSlug);

    if (!project) {
        return (
            <main className="contentPage">
                <section className="pagePanel">
                    <p className="eyebrow">Project not found</p>
                    <h1>That project does not exist yet.</h1>

                    <Link className="pageButton" to="/projects">
                        All projects
                    </Link>
                </section>
            </main>
        );
    }

    const style = projectStatusStyle(project.statusType);
    const sections = sectionsFor(project);

    return (
        <main className="contentPage">
            <article className={`projectFrame ${style.frame}`}>
                <div className="projectPageInner">
                    <div className="projectStatusBanner">
                        <span className={style.label}>{project.status}</span>
                        {project.stage && <span className="stagePill">{project.stage}</span>}
                    </div>

                    <p className="eyebrow">
                        {project.highlight ? `${project.highlight} project` : "Project"}
                    </p>

                    <h1>{project.title}</h1>

                    <p className="pageLead">{project.details}</p>

                    <ul className="tagRow pageTags" aria-label="Technology">
                        {project.tools.map((tool) => (
                            <li key={tool}>
                                <span>{tool}</span>
                            </li>
                        ))}
                    </ul>

                    {project.links?.length > 0 && <ProjectLinks links={project.links} />}

                    {project.showcase && sections.length > 2 && (
                        <nav className="jumpList" aria-label="On this page">
                            {sections.map(({ heading }) => (
                                <a key={heading} href={`#${anchor(heading)}`}>
                                    {heading}
                                </a>
                            ))}
                        </nav>
                    )}

                    {sections.map(({ heading, body }) => (
                        <section className="pageSection" id={anchor(heading)} key={heading}>
                            <h2>{heading}</h2>
                            {body}
                        </section>
                    ))}

                    <div className="pageSection projectLinks">
                        <Link className="pageButton" to="/projects">
                            All projects
                        </Link>
                        <Link className="pageButton" to="/">
                            Back to homepage
                        </Link>
                    </div>
                </div>
            </article>
        </main>
    );
}

export default ProjectPage;
