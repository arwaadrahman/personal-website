// The read side of the content layer. Pages import from here, so this is also
// where automatically synced data would be combined with curated content later
// (see src/synced/README.md).

import { courseworkCategories } from "./coursework.js";
import { currentRotation } from "./interests.js";
import { profile } from "./profile.js";
import { projects as projectRecords } from "./projects.js";
import { projectPath } from "./routes.js";
import { COURSE_STATUSES, PROJECT_STATUSES } from "./statuses.js";

export { profile };

export const projects = projectRecords.map((project) => ({
    ...project,
    status: PROJECT_STATUSES[project.statusType]?.label ?? project.statusType,
    statusNote: PROJECT_STATUSES[project.statusType]?.note ?? null,
}));

export function findProject(slug) {
    return projects.find((project) => project.slug === slug);
}

export const featuredProject = projects.find((project) => project.featured) ?? projects[0];

export const academics = courseworkCategories.map((category) => ({
    ...category,
    courses: category.courses.map((course) => ({
        ...course,
        status: COURSE_STATUSES[course.statusType]?.label ?? course.statusType,
    })),
    relatedProjects: category.relatedProjects.map(
        (entry) => entry.label ?? findProject(entry.slug)?.title ?? entry.slug
    ),
}));

export const rotationItems = currentRotation.map((item) => {
    if (item.cover) {
        return { ...item, coverStyle: "image" };
    }

    const project = item.projectSlug ? findProject(item.projectSlug) : null;
    const statusType = project?.statusType ?? item.statusType;

    return {
        id: item.id,
        label: item.label,
        value: project?.title ?? item.value,
        href: project ? projectPath(project.slug) : item.href,
        coverStyle: "status",
        coverLabel: PROJECT_STATUSES[statusType]?.label ?? statusType,
    };
});
