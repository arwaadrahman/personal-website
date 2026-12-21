function External({ href, children }) {
    return (
        <a className="inlineLink" href={href} target="_blank" rel="noreferrer">
            {children}
        </a>
    );
}

// The courses, topics and milestones of one learning goal. Only recorded work is
// marked as done.
function LearningDetail({ goal }) {
    const covered = goal.topics.filter((topic) => topic.problems.length);
    const ahead = goal.topics.filter((topic) => !topic.problems.length);

    return (
        <>
            {goal.courses.length > 0 && (
                <>
                    <h3>Courses</h3>
                    <ol className="learningList">
                        {goal.courses.map((course) => (
                            <li key={course.id}>
                                {course.url ? <External href={course.url}>{course.title}</External> : course.title}
                                {course.completed.length > 0 && (
                                    <>
                                        <p>
                                            {course.completed.length} of {course.total} modules completed
                                        </p>
                                        <ul>
                                            {course.completed.map((module) => (
                                                <li key={module.id}>
                                                    {module.title}
                                                    {module.learned && `. Learned: ${module.learned.join(", ")}`}
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </li>
                        ))}
                    </ol>
                </>
            )}

            {covered.length > 0 && (
                <>
                    <h3>Problems solved by topic</h3>
                    <ul className="learningList">
                        {covered.map((topic) => (
                            <li key={topic.id}>
                                {topic.title} ({topic.problems.length})
                                <ul>
                                    {topic.problems.map((problem) => (
                                        <li key={problem.slug}>
                                            <External href={problem.url}>{problem.title}</External>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {ahead.length > 0 && (
                <>
                    <h3>{covered.length ? "Topics still to cover" : "Topics to cover"}</h3>
                    <p>{ahead.map((topic) => topic.title).join(" · ")}</p>
                </>
            )}

            {goal.milestones.length > 0 && (
                <>
                    <h3>Milestones</h3>
                    <ul className="learningList">
                        {goal.milestones.map((entry) => (
                            <li key={entry.title}>{entry.title}</li>
                        ))}
                    </ul>
                </>
            )}
        </>
    );
}

export default LearningDetail;
