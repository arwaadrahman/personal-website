import Tag, { StatusTag } from "../components/Tag";
import { academics } from "../content";

function CourseworkPage() {
    return (
        <main className="contentPage courseworkPage">
            <section className="pagePanel courseworkHero">
                <p className="eyebrow">Coursework</p>

                <h1>Coursework</h1>
            </section>

            <section className="courseworkGrid">
                {academics.map((item) => (
                    <article className="courseworkCard" id={item.slug} key={item.slug}>
                        <h2>{item.area}</h2>

                        <div className="courseGroups">
                            {item.groups.map((group) => (
                                <div
                                    className={`courseGroup courseGroup-${group.id}`}
                                    key={group.id}
                                    role="group"
                                    aria-label={`${group.label} courses`}
                                >
                                    <h3>{group.label}</h3>

                                    <div className="courseList">
                                        {group.courses.map((course) => (
                                            <div
                                                className={`coursePill course-${course.statusType}`}
                                                key={course.code}
                                            >
                                                <strong>{course.code}</strong>
                                                <span>{course.name}</span>
                                                <StatusTag statusType={course.statusType}>
                                                    {course.status}
                                                </StatusTag>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {item.relatedProjects.length > 0 && (
                            <div className="relatedList">
                                <strong>Related projects</strong>

                                {item.relatedProjects.map((project) => (
                                    <Tag key={project}>{project}</Tag>
                                ))}
                            </div>
                        )}
                    </article>
                ))}
            </section>
        </main>
    );
}

export default CourseworkPage;
