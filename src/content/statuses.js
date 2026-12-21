// The only place status labels and status notes are written. Records store a
// statusType; the visible text is looked up here so the two cannot disagree.

export const PROJECT_STATUSES = {
    "in-progress": {
        label: "In progress",
        note: {
            heading: "What I am working on",
            body: "This project is actively being developed. As the work becomes more complete, I will add concrete results, screenshots, implementation decisions, and a short reflection on what I learned.",
        },
    },
    planned: {
        label: "Planned",
        note: {
            heading: "Planned direction",
            body: "This is a project I intend to develop as I build the relevant technical skills. It is listed here as planned work rather than as a completed portfolio piece.",
        },
    },
    completed: { label: "Completed" },
    archived: { label: "Archived" },
};

// "term-concluded" means the quarter is over. It says nothing about a result: use
// "completed" only once the owner confirms the course was completed. "planned" is
// the owner's own plan for a future quarter, not a registration or a promise.
export const COURSE_STATUSES = {
    completed: { label: "Completed" },
    "in-progress": { label: "In progress" },
    "term-concluded": { label: "Term concluded" },
    planned: { label: "Planned" },
};

// Quarters that a course can refer to: ended ones for "term-concluded", upcoming
// ones for "planned".
export const TERMS = {
    "autumn-2026": { label: "Autumn 2026" },
    "winter-2027": { label: "Winter 2027" },
    "spring-2027": { label: "Spring 2027" },
};

export const LEARNING_STATUSES = {
    completed: { label: "Completed" },
    "in-progress": { label: "In progress" },
    planned: { label: "Planned" },
};
