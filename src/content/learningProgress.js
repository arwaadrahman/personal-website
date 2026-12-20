// Joins the curriculum with the progress records. The page renders only this
// shape, so records from a future integration need no UI change.

const newestFirst = (key) => (a, b) => b[key].localeCompare(a[key]);

export function buildLearning(goals, { solvedProblems, completedModules, milestones }) {
    return goals.map((goal) => {
        const done = new Map(completedModules.map((record) => [record.module, record]));
        const courses = (goal.courses ?? []).map((course) => ({
            ...course,
            total: course.modules.length,
            completed: course.modules
                .filter((module) => done.has(module.id))
                .map((module) => ({ ...done.get(module.id), ...module })),
        }));

        const topicIds = new Set((goal.topics ?? []).map((topic) => topic.id));
        const problems = solvedProblems
            .filter((problem) => topicIds.has(problem.topic))
            .map((problem) => ({ ...problem, url: `https://leetcode.com/problems/${problem.slug}/` }))
            .sort(newestFirst("solvedOn"));
        const topics = (goal.topics ?? []).map((topic) => ({
            ...topic,
            problems: problems.filter((problem) => problem.topic === topic.id),
        }));

        // Null until something is recorded: there is no "0 of 25" to show.
        const modules = courses.reduce((sum, course) => sum + course.completed.length, 0);
        const moduleTotal = courses.reduce((sum, course) => sum + course.total, 0);
        let progress = null;
        if (modules) progress = `${modules} of ${moduleTotal} modules completed`;
        if (problems.length) {
            progress = `${problems.length} of ${goal.problemTarget} problems solved`;
        }

        return {
            ...goal,
            courses,
            topics,
            progress,
            solved: problems.length,
            milestones: milestones.filter((entry) => entry.goal === goal.id).sort(newestFirst("date")),
        };
    });
}
