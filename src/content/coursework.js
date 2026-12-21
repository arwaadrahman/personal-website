// University coursework only. Independent study belongs in learning.js.
//
// Course fields: code, name, statusType, priority (lower is listed first, unique in
// its category), term (required for "term-concluded" and "planned") and hidden;
// see statuses.js. Change statusType to "completed" only once the owner confirms it.
// "hidden: true" keeps a course off the Coursework page without deleting it: remove
// the flag to show it again. A category with no visible course is not shown.
// Grades, GPA and other fields are rejected by validation on purpose.
//
// TODO(owner): no course is recorded as "in-progress" yet, so the Current group is
// empty and not shown. Add the courses you are taking now (statusType "in-progress").
// relatedProjects entries are either { slug } (a project record) or { label }
// (work that has no project page).

export const courseworkCategories = [
    {
        slug: "computing",
        area: "Computing Coursework",
        details:
            "Coursework focused on data structures, algorithms, data science, databases, programming fundamentals, and professional practice in human-centered technology.",
        courses: [
            { code: "CSE 373", name: "Data Structures and Algorithms", statusType: "term-concluded", term: "autumn-2026", priority: 10 },
            { code: "CSE 123", name: "Introduction to Computer Programming III", statusType: "completed", priority: 60 },
            { code: "CSE 122", name: "Introduction to Computer Programming II", statusType: "completed", priority: 70, hidden: true },
            { code: "INFO 200", name: "Intellectual Foundations of Informatics", statusType: "completed", priority: 80, hidden: true },
            { code: "CSE 121", name: "Introduction to Computer Programming I", statusType: "completed", priority: 90, hidden: true },
            { code: "INFO 370", name: "Core Methods in Data Science", statusType: "planned", term: "spring-2027", priority: 20 },
            { code: "INFO 201", name: "Foundational Skills for Data Science", statusType: "planned", term: "winter-2027", priority: 30 },
            { code: "INFO 330", name: "Databases and Data Modeling", statusType: "planned", term: "spring-2027", priority: 40 },
            { code: "INFO 280", name: "Professional Practices in Informatics", statusType: "planned", term: "spring-2027", priority: 50 },
        ],
        relatedProjects: [{ slug: "personal-website" }, { slug: "solitaire" }],
    },
    {
        slug: "public-policy",
        area: "Public Policy Coursework",
        details:
            "Coursework focused on policy analysis, evidence, government, and social impact.",
        courses: [
            { code: "PUBPOL 313", name: "Evidence-Based Policy Implementation", statusType: "term-concluded", term: "autumn-2026", priority: 10 },
            { code: "PUBPOL 201", name: "Introduction to Public Policy", statusType: "completed", priority: 50, hidden: true },
            { code: "AP GOV", name: "AP Government and Politics", statusType: "completed", priority: 60, hidden: true },
            { code: "PUBPOL 303", name: "Methods of Policy Inquiry", statusType: "planned", term: "winter-2027", priority: 20 },
            { code: "PUBPOL 402", name: "Ethics, Leadership, and Policy Implementation", statusType: "planned", term: "winter-2027", priority: 30 },
            { code: "PUBPOL 302", name: "Public Service Leadership", statusType: "planned", term: "spring-2027", priority: 40 },
        ],
        relatedProjects: [{ slug: "policy-analysis" }],
    },
    {
        slug: "mathematics",
        area: "Mathematics Coursework",
        details:
            "Mathematics coursework supporting computer science, statistics, analytics, and future machine learning work.",
        courses: [
            { code: "MATH 208", name: "Matrix Algebra with Applications", statusType: "term-concluded", term: "autumn-2026", priority: 10, hidden: true },
            { code: "MATH 126", name: "Calculus with Analytic Geometry III", statusType: "completed", priority: 20, hidden: true },
            { code: "AP STATS", name: "AP Statistics", statusType: "completed", priority: 30, hidden: true },
            { code: "AP CALC BC", name: "AP Calculus BC", statusType: "completed", priority: 40, hidden: true },
        ],
        relatedProjects: [],
    },
    {
        slug: "other-humanities",
        area: "Other Humanities Coursework",
        details: "Coursework focused on writing, social impact, and historical context.",
        courses: [
            { code: "CHID 320", name: "Seminar in Public Writing: Writing for Social Good", statusType: "completed", priority: 10, hidden: true },
            { code: "HSTAA 231", name: "Race and American History", statusType: "completed", priority: 20, hidden: true },
            { code: "BE 200", name: "Introduction to Built Environments", statusType: "term-concluded", term: "autumn-2026", priority: 30, hidden: true },
        ],
        relatedProjects: [],
    },
];
