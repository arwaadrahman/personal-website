// The rolling window for planned coursework. Pure functions, so tests can pick
// the date.

import { TERMS } from "./statuses.js";

export const PLANNED_WINDOW = 2;

const isoDay = (date) =>
    [date.getFullYear(), date.getMonth() + 1, date.getDate()]
        .map((part) => String(part).padStart(2, "0"))
        .join("-");

// The first quarters that have not ended yet, including one now under way.
export function upcomingTerms(date = new Date()) {
    const today = isoDay(date);

    return Object.keys(TERMS)
        .filter((id) => TERMS[id].ends >= today)
        .slice(0, PLANNED_WINDOW);
}

// Planned courses outside the window are hidden, not reclassified. Everything
// else is always shown. Lowest priority number comes first.
export function visibleCourses(courses, date = new Date()) {
    const window = upcomingTerms(date);

    return courses
        .filter((course) => course.statusType !== "planned" || window.includes(course.term))
        .sort((a, b) => a.priority - b.priority);
}
