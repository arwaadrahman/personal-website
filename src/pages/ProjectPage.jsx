import { Link, useParams } from "react-router-dom";
import ItemLink from "../components/ItemLink";
import { projectStatusStyle } from "../components/projectStatusStyle";
import { findProject } from "../content";

const FEATURE_GROUPS = [
    { key: "implemented", heading: "Implemented" },
    { key: "planned", heading: "Planned" },
];

function Paragraphs({ items }) {
    return items.map((paragraph) => <p key={paragraph}>{paragraph}</p>);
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

                    <Link className="pageButton" to="/">
                        Back home
                    </Link>
                </section>
            </main>
        );
    }

    const style = projectStatusStyle(project.statusType);
    const featureGroups = FEATURE_GROUPS.filter(({ key }) => project.features?.[key]?.length);

    return (
        <main className="contentPage">
            <section className={`projectFrame ${style.frame}`}>
                <div className="projectPageInner">
                    <div className="projectStatusBanner">
                        <span className={style.label}>{project.status}</span>
                    </div>

                    <p className="eyebrow">Project</p>

                    <h1>{project.title}</h1>

                    <p className="pageLead">{project.details}</p>

                    <div className="tagRow pageTags">
                        {project.tools.map((tool) => (
                            <span key={tool}>{tool}</span>
                        ))}
                    </div>

                    {project.statusNote && (
                        <div className="pageSection">
                            <h2>{project.statusNote.heading}</h2>
                            <p>{project.statusNote.body}</p>
                        </div>
                    )}

                    {featureGroups.map(({ key, heading }) => (
                        <div className="pageSection" key={key}>
                            <h2>{heading}</h2>
                            <ul className="pageList">
                                {project.features[key].map((feature) => (
                                    <li key={feature}>{feature}</li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {project.media?.length > 0 && (
                        <div className="pageSection">
                            <h2>Screenshots and diagrams</h2>
                            {project.media.map((item) => (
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
                            ))}
                        </div>
                    )}

                    {project.caseStudy?.map((block) => (
                        <div className="pageSection" key={block.heading}>
                            <h2>{block.heading}</h2>
                            <Paragraphs items={block.paragraphs} />
                            {block.bullets && (
                                <ul className="pageList">
                                    {block.bullets.map((bullet) => (
                                        <li key={bullet}>{bullet}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}

                    {project.journal?.length > 0 && (
                        <div className="pageSection">
                            <h2>Development journal</h2>
                            {project.journal.map((entry) => (
                                <article key={`${entry.date} ${entry.title}`}>
                                    <h3>{entry.title}</h3>
                                    <time dateTime={entry.date}>{entry.date}</time>
                                    <Paragraphs items={entry.paragraphs} />
                                </article>
                            ))}
                        </div>
                    )}

                    {project.links?.length > 0 && (
                        <div className="pageSection projectLinks">
                            {project.links.map((link) =>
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
