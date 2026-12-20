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
// "completed" only once the owner confirms the course was completed.
export const COURSE_STATUSES = {
    completed: { label: "Completed" },
    "in-progress": { label: "In progress" },
    "term-concluded": { label: "Term concluded" },
    planned: { label: "Planned" },
};

// Academic-year quarters, oldest first. "ends" is the last day of final exams; it
// only decides which planned courses are shown, never whether one was completed.
// 2026-27 dates are from the UW academic calendar; later ones are estimates.
export const TERMS = {
    "autumn-2026": { label: "Autumn 2026", ends: "2026-12-18" },
    "winter-2027": { label: "Winter 2027", ends: "2027-03-19" },
    "spring-2027": { label: "Spring 2027", ends: "2027-06-11" },
    "autumn-2027": { label: "Autumn 2027", ends: "2027-12-17" },
    "winter-2028": { label: "Winter 2028", ends: "2028-03-17" },
    "spring-2028": { label: "Spring 2028", ends: "2028-06-09" },
};

export const LEARNING_STATUSES = {
    completed: { label: "Completed" },
    "in-progress": { label: "In progress" },
    planned: { label: "Planned" },
};
