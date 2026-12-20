// The read side of the content layer. Pages import from here, so this is also
// where automatically synced data would be combined with curated content later
// (see src/synced/README.md).

import githubFeed from "../synced/github.json" with { type: "json" };
import { courseworkCategories } from "./coursework.js";
import { entertainment } from "./entertainment.js";
import { experience as experienceRecords } from "./experience.js";
import { feedState } from "./feedState.js";
import { currentRotation } from "./interests.js";
import { independentLearning } from "./learning.js";
import { buildLearning } from "./learningProgress.js";
import { completedModules, milestones, solvedProblems } from "./progress.js";
import { profile as profileRecord } from "./profile.js";
import { projects as projectRecords } from "./projects.js";
import { syncSources } from "./sources.js";
import { COURSE_STATUSES, LEARNING_STATUSES, PROJECT_STATUSES, TERMS } from "./statuses.js";
import { visibleCourses } from "./terms.js";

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

export const academics = courseworkCategories.map((category) => ({
    ...category,
    courses: visibleCourses(category.courses).map((course) => {
        const status = COURSE_STATUSES[course.statusType]?.label ?? course.statusType;
        const term = TERMS[course.term]?.label;

        if (!term) return { ...course, status };

        const parts = course.statusType === "planned" ? [status, term] : [term, status];
        return { ...course, status: parts.join(" · ") };
    }),
    relatedProjects: category.relatedProjects.map(
        (entry) => entry.label ?? findProject(entry.slug)?.title ?? entry.slug
    ),
}));

export const learning = buildLearning(independentLearning, {
    solvedProblems,
    completedModules,
    milestones,
}).map((entry) => ({
    ...entry,
    status: LEARNING_STATUSES[entry.statusType]?.label ?? entry.statusType,
}));

export const experience = experienceRecords;

// Terms that have ended, each with the courses recorded against it.
export const concludedTerms = Object.entries(TERMS)
    .map(([id, term]) => ({
        id,
        label: term.label,
        courses: courseworkCategories
            .flatMap((category) => category.courses)
            .filter((course) => course.term === id && course.statusType === "term-concluded"),
    }))
    .filter((term) => term.courses.length > 0);

export const rotationItems = currentRotation.map((item) => {
    if (item.cover) {
        return { ...item, coverStyle: "image" };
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

export { syncSources };

// Synced records, kept apart from the curated content above.
const synced = (feed) => ({ ...feed, state: feedState(feed) });

// Filtered again so a repository taken off the allowlist disappears at once.
export const recentCommits = synced({
    ...githubFeed,
    items: githubFeed.items.filter((item) => syncSources.github.repositories.includes(item.repo)),
});

// Entertainment is curated, never synced straight to the page.
export const favoriteGroups = [
    { id: "artists", label: "Artists", titles: entertainment.artists },
    { id: "movies", label: "Movies", titles: entertainment.movies },
    { id: "tv", label: "TV shows", titles: entertainment.tvShows },
].filter((group) => group.titles.length);
