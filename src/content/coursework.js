// University coursework only. Independent study belongs in learning.js.
//
// Course fields: code, name, statusType and (required for "term-concluded") term;
// see statuses.js. Grades, GPA and other fields are rejected by validation on purpose.
// relatedProjects entries are either { slug } (a project record) or { label }
// (work that has no project page).

export const courseworkCategories = [
    {
        slug: "computing",
        area: "Computing Coursework",
        details:
            "Coursework focused on programming fundamentals, software design, data structures, algorithms, and core computing systems. Coursework connecting human-centered technology, data skills, professional practice, research methods, and database systems.",
        courses: [
            { code: "CSE 121", name: "Introduction to Computer Programming I", statusType: "completed" },
            { code: "CSE 122", name: "Introduction to Computer Programming II", statusType: "completed" },
            { code: "CSE 123", name: "Introduction to Computer Programming III", statusType: "completed" },
            { code: "CSE 373", name: "Data Structures and Algorithms", statusType: "term-concluded", term: "autumn-2026" },
            { code: "CSE 351", name: "The Hardware/Software Interface", statusType: "planned" },
            { code: "CSE 311", name: "Foundations of Computing I", statusType: "planned" },
            { code: "CSE 331", name: "Software Design and Implementation", statusType: "planned" },
            { code: "INFO 200", name: "Intellectual Foundations of Informatics", statusType: "completed" },
            { code: "INFO 201", name: "Foundational Skills for Data Science", statusType: "planned" },
            { code: "INFO 280", name: "Professional Practices in Informatics", statusType: "planned" },
            { code: "INFO 300", name: "Research Methods", statusType: "planned" },
            { code: "INFO 330", name: "Databases and Data Modeling", statusType: "planned" },
        ],
        relatedProjects: [{ label: "Personal Portfolio Website" }, { slug: "solitaire" }],
    },
    {
        slug: "public-policy",
        area: "Public Policy Coursework",
        details:
            "Coursework focused on policy analysis, evidence, government, and social impact.",
        courses: [
            { code: "AP GOV", name: "AP Government and Politics", statusType: "completed" },
            { code: "PUBPOL 201", name: "Introduction to Public Policy", statusType: "completed" },
            { code: "PUBPOL 313", name: "Evidence-Based Policy Implementation", statusType: "term-concluded", term: "autumn-2026" },
            { code: "PUBPOL 301", name: "Truth, Evidence, and Public Policy", statusType: "planned" },
            { code: "PUBPOL 303", name: "Methods of Policy Inquiry", statusType: "planned" },
        ],
        relatedProjects: [{ slug: "policy-analysis" }],
    },
    {
        slug: "mathematics",
        area: "Mathematics Coursework",
        details:
            "Mathematics coursework supporting computer science, statistics, analytics, and future machine learning work.",
        courses: [
            { code: "AP CALC BC", name: "AP Calculus BC", statusType: "completed" },
            { code: "AP STATS", name: "AP Statistics", statusType: "completed" },
            { code: "MATH 126", name: "Calculus with Analytic Geometry III", statusType: "completed" },
            { code: "MATH 208", name: "Matrix Algebra with Applications", statusType: "term-concluded", term: "autumn-2026" },
        ],
        relatedProjects: [],
    },
    {
        slug: "other-humanities",
        area: "Other Humanities Coursework",
        details: "Coursework focused on writing, social impact, and historical context.",
        courses: [
            { code: "HSTAA 231", name: "Race and American History", statusType: "completed" },
            { code: "CHID 320", name: "Seminar in Public Writing: Writing for Social Good", statusType: "completed" },
            { code: "BE 200", name: "Introduction to Built Environments", statusType: "term-concluded", term: "autumn-2026" },
        ],
        relatedProjects: [],
    },
];
