// The read side of the content layer. Pages import from here, so this is also
// where automatically synced data would be combined with curated content later
// (see src/synced/README.md).

import { courseworkCategories } from "./coursework.js";
import { entertainment } from "./entertainment.js";
import { experience as experienceRecords } from "./experience.js";
import { currentRotation } from "./interests.js";
import { independentLearning } from "./learning.js";
import { buildLearning } from "./learningProgress.js";
import { completedModules, milestones, solvedProblems } from "./progress.js";
import { profile as profileRecord } from "./profile.js";
import { projects as projectRecords } from "./projects.js";
import { COURSE_STATUSES, LEARNING_STATUSES, PROJECT_STATUSES, TERMS } from "./statuses.js";

export const projects = projectRecords.map((project) => ({
    ...project,
    status: PROJECT_STATUSES[project.statusType]?.label ?? project.statusType,
    // The generic note is for projects with nothing more specific to say.
    statusNote:
        project.features || project.caseStudy
            ? null
            : (PROJECT_STATUSES[project.statusType]?.note ?? null),
    highlight: project.featured ? "Flagship" : project.currentFocus ? "Current focus" : null,
}));

export function findProject(slug) {
    return projects.find((project) => project.slug === slug);
}

export const featuredProject = projects.find((project) => project.featured) ?? projects[0];

export const currentFocusProject =
    projects.find((project) => project.currentFocus) ?? featuredProject;

export const showcaseProjects = projects.filter((project) => project.showcase);

// The Projects dropdown: showcase projects unless one opts out with inMenu: false.
export const menuProjects = showcaseProjects.filter((project) => project.inMenu !== false);

export const otherProjects = projects.filter((project) => !project.showcase);

export const profile = {
    ...profileRecord,
    snapshot: profileRecord.snapshot.map((block) =>
        block.currentFocus
            ? {
                  id: block.id,
                  label: block.label,
                  headline: currentFocusProject.title,
                  body: currentFocusProject.summary,
              }
            : block
    ),
};

// What the Coursework page shows: courses with "hidden: true" are left out, and
// the rest are grouped by status. "term-concluded" counts as completed here, but
// its card still says "Term concluded" because that is all that record claims.
export const COURSE_GROUPS = [
    { id: "current", label: "Current", types: ["in-progress"] },
    { id: "completed", label: "Completed", types: ["completed", "term-concluded"] },
    { id: "planned", label: "Planned", types: ["planned"] },
];

export const academics = courseworkCategories
    .map((category) => {
        const courses = category.courses
            .filter((course) => !course.hidden)
            .sort((a, b) => a.priority - b.priority)
            .map((course) => {
                const status = COURSE_STATUSES[course.statusType]?.label ?? course.statusType;
                const term = TERMS[course.term]?.label;

                return { ...course, status: term ? `${term} · ${status}` : status };
            });

        return {
            ...category,
            courses,
            groups: COURSE_GROUPS.map((group) => ({
                id: group.id,
                label: group.label,
                courses: courses.filter((course) => group.types.includes(course.statusType)),
            })).filter((group) => group.courses.length > 0),
            relatedProjects: category.relatedProjects.map(
                (entry) => entry.label ?? findProject(entry.slug)?.title ?? entry.slug
            ),
        };
    })
    .filter((category) => category.courses.length > 0);

export const learning = buildLearning(independentLearning, {
    solvedProblems,
    completedModules,
    milestones,
}).map((entry) => ({
    ...entry,
    status: LEARNING_STATUSES[entry.statusType]?.label ?? entry.statusType,
}));

export const experience = experienceRecords;

export const rotationItems = currentRotation.map((item) => {
    if (item.cover) {
        return { ...item, coverStyle: "image" };
    }

    if (!item.statusType) {
        return { id: item.id, label: item.label, value: item.value, href: item.href, coverStyle: "plain" };
    }

    return {
        id: item.id,
        label: item.label,
        value: item.value,
        href: item.href,
        coverStyle: "status",
        coverLabel: PROJECT_STATUSES[item.statusType]?.label ?? item.statusType,
    };
});

// Entertainment is curated, never synced straight to the page.
export const favoriteGroups = [
    { id: "artists", label: "Artists", titles: entertainment.artists },
    { id: "movies", label: "Movies", titles: entertainment.movies },
    { id: "tv", label: "TV shows", titles: entertainment.tvShows },
].filter((group) => group.titles.length);
