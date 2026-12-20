// University coursework only. Independent study belongs in learning.js.
//
// Course fields: code, name, statusType, priority (lower is listed first, unique in
// its category) and term (required for "term-concluded"); see statuses.js. Change
// statusType to "completed" only once the owner confirms it. Future courses and
// quarters are not published: describe them in the category's plannedInterests
// instead. Grades, GPA and other fields are rejected by validation on purpose.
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
            { code: "CSE 122", name: "Introduction to Computer Programming II", statusType: "completed", priority: 70 },
            { code: "INFO 200", name: "Intellectual Foundations of Informatics", statusType: "completed", priority: 80 },
            { code: "CSE 121", name: "Introduction to Computer Programming I", statusType: "completed", priority: 90 },
        ],
        plannedInterests: "Data science methods, databases and data modeling, and professional practice in informatics.",
        relatedProjects: [{ slug: "personal-website" }, { slug: "solitaire" }],
    },
    {
        slug: "public-policy",
        area: "Public Policy Coursework",
        details:
            "Coursework focused on policy analysis, evidence, government, and social impact.",
        courses: [
            { code: "PUBPOL 313", name: "Evidence-Based Policy Implementation", statusType: "term-concluded", term: "autumn-2026", priority: 10 },
            { code: "PUBPOL 201", name: "Introduction to Public Policy", statusType: "completed", priority: 50 },
            { code: "AP GOV", name: "AP Government and Politics", statusType: "completed", priority: 60 },
        ],
        plannedInterests: "Policy research methods, public service leadership, and ethics in policy implementation.",
        relatedProjects: [{ slug: "policy-analysis" }],
    },
    {
        slug: "mathematics",
        area: "Mathematics Coursework",
        details:
            "Mathematics coursework supporting computer science, statistics, analytics, and future machine learning work.",
        courses: [
            { code: "MATH 208", name: "Matrix Algebra with Applications", statusType: "term-concluded", term: "autumn-2026", priority: 10 },
            { code: "MATH 126", name: "Calculus with Analytic Geometry III", statusType: "completed", priority: 20 },
            { code: "AP STATS", name: "AP Statistics", statusType: "completed", priority: 30 },
            { code: "AP CALC BC", name: "AP Calculus BC", statusType: "completed", priority: 40 },
        ],
        relatedProjects: [],
    },
    {
        slug: "other-humanities",
        area: "Other Humanities Coursework",
        details: "Coursework focused on writing, social impact, and historical context.",
        courses: [
            { code: "CHID 320", name: "Seminar in Public Writing: Writing for Social Good", statusType: "completed", priority: 10 },
            { code: "HSTAA 231", name: "Race and American History", statusType: "completed", priority: 20 },
            { code: "BE 200", name: "Introduction to Built Environments", statusType: "term-concluded", term: "autumn-2026", priority: 30 },
        ],
        relatedProjects: [],
    },
];
