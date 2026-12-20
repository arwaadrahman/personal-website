import { academics, concludedTerms } from "../content";

function CourseworkPage() {
    return (
        <main className="contentPage">
            <section className="pagePanel courseworkHero">
                <p className="eyebrow">Coursework</p>

                <h1>Coursework</h1>

                <p className="pageLead">
                    Courses and academic areas connected to computer science, informatics,
                    mathematics, public policy, writing, and project-based learning.
                </p>
            </section>

            <section className="courseworkGrid">
                {academics.map((item) => (
                    <article className="courseworkCard" id={item.slug} key={item.slug}>
                        <h2>{item.area}</h2>

                        <p>{item.details}</p>

                        <div className="courseList">
                            {item.courses.map((course) => (
                                <div
                                    className={`coursePill course-${course.statusType}`}
                                    key={course.code}
                                >
                                    <strong>{course.code}</strong>
                                    <span>{course.name}</span>
                                    <em>{course.status}</em>
                                </div>
                            ))}
                        </div>

                        {item.plannedInterests && (
                            <div className="relatedList">
                                <strong>Planned interests</strong>

                                <span>{item.plannedInterests}</span>
                            </div>
                        )}

                        {item.relatedProjects.length > 0 && (
                            <div className="relatedList">
                                <strong>Related projects</strong>

                                {item.relatedProjects.map((project) => (
                                    <span key={project}>{project}</span>
                                ))}
                            </div>
                        )}
                    </article>
                ))}
            </section>

            {concludedTerms.map((term) => (
                <section className="pagePanel termArchive" key={term.id} id={term.id}>
                    <p className="eyebrow">Past term</p>

                    <h2>{term.label}</h2>

                    <p>
                        This quarter has ended. “Term concluded” records that the term is over;
                        it does not indicate a result.
                    </p>

                    <ul className="pageList">
                        {term.courses.map((course) => (
                            <li key={course.code}>
                                {course.code}: {course.name}
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </main>
    );
}

export default CourseworkPage;