// Validates src/content. Run with `npm run validate`; `vite build` runs it too and
// fails on any error. No dependencies.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { courseworkCategories } from "../src/content/coursework.js";
import { experience } from "../src/content/experience.js";
import { entertainment } from "../src/content/entertainment.js";
import { currentRotation } from "../src/content/interests.js";
import { independentLearning } from "../src/content/learning.js";
import { profile } from "../src/content/profile.js";
import { completedModules, milestones, solvedProblems } from "../src/content/progress.js";
import { projects } from "../src/content/projects.js";
import { publicRoutes, SITE_URL, staticRoutes } from "../src/content/routes.js";
import githubFeed from "../src/synced/github.json" with { type: "json" };
import { syncSources } from "../src/content/sources.js";
import { feedErrors, isSafeText } from "../src/content/syncedSchema.js";
import { COURSE_STATUSES, LEARNING_STATUSES, PROJECT_STATUSES, TERMS } from "../src/content/statuses.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PUBLIC_DIR = path.join(ROOT, "public");

export const content = {
    profile,
    projects,
    courseworkCategories,
    currentRotation,
    independentLearning,
    progress: { solvedProblems, completedModules, milestones },
    experience,
    syncSources,
    synced: { github: githubFeed },
    entertainment,
    staticRoutes,
    siteUrl: SITE_URL,
};

const CATEGORY_SLUGS = ["computing", "public-policy", "mathematics", "other-humanities"];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SENSITIVE = [
    ["a phone number", /(?<![\d/_-])\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?![\d/_-])/],
    ["an API token or key", /\b(gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/],
    ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

// ---- field checks: each returns an error message, or null when the value is fine ----

const isText = (value) => typeof value === "string" && value.trim() !== "";
const text = (value) => (isText(value) ? null : "must be a non-empty string");
const flag = (value) => (typeof value === "boolean" ? null : "must be true or false");
const isTrue = (value) => (value === true ? null : "must be true");
const record = () => null; // shape is checked separately
const slug = (value) => (isText(value) && SLUG.test(value) ? null : "must be a lowercase-hyphen slug");
const size = (value) => (Number.isInteger(value) && value > 0 ? null : "must be a positive integer");
const list = (value) => (Array.isArray(value) ? null : "must be an array");
const textList = (value) =>
    Array.isArray(value) && value.every(isText) ? null : "must be an array of non-empty strings";
const oneOf = (allowed) => (value) =>
    allowed.includes(value) ? null : `must be one of: ${allowed.join(", ")} (got "${value}")`;
const month = (value) => (/^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? null : "must be YYYY-MM");
const day = (value) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value)
        ? null
        : "must be a real date as YYYY-MM-DD";

function httpsUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password
            ? null
            : "must be an https:// URL without credentials";
    } catch {
        return "must be an https:// URL";
    }
}

export function validateContent(input, { publicDir = PUBLIC_DIR } = {}) {
    const errors = [];
    const fail = (where, message) => errors.push(`${where}: ${message}`);

    // Checks required and optional fields and rejects anything not listed.
    function shape(record, where, required, optional = {}) {
        if (!record || typeof record !== "object" || Array.isArray(record)) {
            fail(where, "must be an object");
            return false;
        }

        for (const [key, check] of Object.entries(required)) {
            const message = record[key] === undefined ? "is required" : check(record[key]);
            if (message) fail(`${where}.${key}`, message);
        }

        for (const [key, value] of Object.entries(record)) {
            if (key in required) continue;
            if (!(key in optional)) {
                fail(`${where}.${key}`, "is not an allowed field");
                continue;
            }
            const message = optional[key](value);
            if (message) fail(`${where}.${key}`, message);
        }

        return true;
    }

    function each(value, where, visit) {
        if (!Array.isArray(value)) {
            fail(where, "must be an array");
            return;
        }
        value.forEach((item, index) => visit(item, `${where}[${index}]`));
    }

    function unique(values, where) {
        const seen = new Set();
        for (const value of values) {
            if (value === undefined) continue;
            const key = String(value).trim().toLowerCase();
            if (seen.has(key)) fail(where, `duplicate "${value}"`);
            seen.add(key);
        }
    }

    function publicFile(value) {
        if (!isText(value) || !value.startsWith("/") || value.startsWith("//") || value.includes("..")) {
            return "must be a path such as /folder/file.jpg inside public/";
        }
        return fs.existsSync(path.join(publicDir, value)) ? null : `file not found in public/: ${value}`;
    }

    const projectList = Array.isArray(input.projects) ? input.projects : [];
    const projectSlugs = new Set(projectList.map((project) => project?.slug));
    const routePaths = new Set(publicRoutes(projectList.filter(Boolean)).map((route) => route.path));

    // In-site paths must be a real route or a real public file; anything else must be https.
    function href(value) {
        if (isText(value) && value.startsWith("/") && !value.startsWith("//")) {
            return routePaths.has(value) || publicFile(value) === null
                ? null
                : `is not a public route or file: ${value}`;
        }
        return httpsUrl(value);
    }

    // ---- routes ----
    each(input.staticRoutes, "staticRoutes", (route, where) =>
        shape(route, where, { path: text, priority: text })
    );
    if (Array.isArray(input.staticRoutes)) {
        unique(input.staticRoutes.map((route) => route?.path), "staticRoutes.path");
    }
    const siteError = httpsUrl(input.siteUrl);
    if (siteError) fail("siteUrl", siteError);

    // ---- profile ----
    const profileOk = shape(input.profile, "profile", {
        name: text,
        photo: () => null,
        intro: text,
        rotationIntro: text,
        snapshot: list,
        more: text,
        contact: () => null,
    });
    if (profileOk) {
        shape(input.profile.photo, "profile.photo", { src: publicFile, alt: text, width: size, height: size });
        each(input.profile.snapshot, "profile.snapshot", (item, where) =>
            item?.currentFocus !== undefined
                ? shape(item, where, { id: slug, label: text, currentFocus: isTrue })
                : shape(item, where, { id: slug, label: text, headline: text, body: text })
        );
        unique((input.profile.snapshot ?? []).map?.((item) => item?.id) ?? [], "profile.snapshot.id");
        shape(input.profile.contact, "profile.contact", {
            email: (value) => (/^[^\s@?&]+@[^\s@?&]+\.[a-z]{2,}$/i.test(value) ? null : "must be a plain email address"),
            github: httpsUrl,
            linkedin: httpsUrl,
        });
    }

    // ---- projects ----
    each(input.projects, "projects", (project, where) => {
        const ok = shape(
            project,
            where,
            {
                slug,
                title: text,
                shortTitle: text,
                statusType: oneOf(Object.keys(PROJECT_STATUSES)),
                summary: text,
                details: text,
                tools: (value) => textList(value) ?? (value.length ? null : "must not be empty"),
            },
            {
                featured: flag,
                currentFocus: flag,
                showcase: flag,
                stage: text,
                tileTags: textList,
                features: record,
                architecture: record,
                links: list,
                media: list,
                caseStudy: list,
                milestones: list,
                journal: list,
            }
        );
        if (!ok) return;

        if (project.features !== undefined) {
            if (shape(project.features, `${where}.features`, {}, { implemented: textList, planned: textList })) {
                // A feature cannot be both done and not done.
                unique(
                    [...(project.features.implemented ?? []), ...(project.features.planned ?? [])],
                    `${where}.features`
                );
            }
        }
        if (project.architecture !== undefined) {
            const at = `${where}.architecture`;
            const ok = shape(project.architecture, at, { summary: text, layers: list }, { external: list });
            if (ok) {
                each(project.architecture.layers, `${at}.layers`, (layer, layerAt) =>
                    shape(layer, layerAt, { name: text, technology: text, responsibilities: textList }, { link: text })
                );
                const names = (Array.isArray(project.architecture.layers) ? project.architecture.layers : [])
                    .map((layer) => layer?.name);
                unique(names, `${at}.layers.name`);
                if (project.architecture.external !== undefined) {
                    each(project.architecture.external, `${at}.external`, (item, itemAt) =>
                        shape(item, itemAt, {
                            name: text,
                            layer: (value) => (names.includes(value) ? null : `no layer named "${value}"`),
                            detail: text,
                        })
                    );
                }
            }
        }
        if (project.milestones !== undefined) {
            each(project.milestones, `${where}.milestones`, (entry, at) =>
                shape(entry, at, { date: day, title: text, summary: text })
            );
        }
        if (project.links !== undefined) {
            each(project.links, `${where}.links`, (link, at) => shape(link, at, { label: text, url: href }));
        }
        if (project.media !== undefined) {
            each(project.media, `${where}.media`, (item, at) =>
                shape(item, at, { src: publicFile, alt: text, width: size, height: size }, { caption: text })
            );
        }
        if (project.caseStudy !== undefined) {
            each(project.caseStudy, `${where}.caseStudy`, (block, at) => {
                const ok = shape(block, at, { heading: text, paragraphs: textList }, { bullets: textList, items: list });
                if (ok && block.items !== undefined) {
                    each(block.items, `${at}.items`, (item, itemAt) =>
                        shape(item, itemAt, { title: text, text })
                    );
                }
            });
        }
        if (project.journal !== undefined) {
            each(project.journal, `${where}.journal`, (entry, at) =>
                shape(entry, at, { date: day, title: text, paragraphs: textList })
            );
        }
    });
    unique(projectList.map((project) => project?.slug), "projects.slug");
    unique(projectList.map((project) => project?.title), "projects.title");
    const featured = projectList.filter((project) => project?.featured === true).length;
    if (featured !== 1) fail("projects", `exactly one project must be featured (found ${featured})`);
    const focus = projectList.filter((project) => project?.currentFocus === true).length;
    if (focus !== 1) fail("projects", `exactly one project must be the current focus (found ${focus})`);

    // ---- coursework ----
    const courses = [];
    each(input.courseworkCategories, "courseworkCategories", (category, where) => {
        const ok = shape(category, where, {
            slug: oneOf(CATEGORY_SLUGS),
            area: text,
            details: text,
            courses: list,
            relatedProjects: list,
        });
        if (!ok) return;

        each(category.courses, `${where}.courses`, (course, at) => {
            const required = { code: text, name: text, statusType: oneOf(Object.keys(COURSE_STATUSES)) };
            if (shape(course, at, { ...required, priority: size }, { term: oneOf(Object.keys(TERMS)) })) {
                courses.push(course);
                if (["planned", "term-concluded"].includes(course.statusType) && course.term === undefined) {
                    fail(`${at}.term`, `is required for a ${course.statusType} course`);
                }
            }
        });
        if (Array.isArray(category.courses)) {
            unique(category.courses.map((course) => course?.priority), `${where}.courses.priority`);
        }
        each(category.relatedProjects, `${where}.relatedProjects`, (entry, at) => {
            if (!shape(entry, at, {}, { slug, label: text })) return;
            if (("slug" in entry) === ("label" in entry)) fail(at, "needs exactly one of slug or label");
            if (entry.slug !== undefined && !projectSlugs.has(entry.slug)) {
                fail(at, `no project with slug "${entry.slug}"`);
            }
        });
    });
    const categorySlugs = (Array.isArray(input.courseworkCategories) ? input.courseworkCategories : [])
        .map((category) => category?.slug);
    unique(categorySlugs, "courseworkCategories.slug");
    for (const required of CATEGORY_SLUGS) {
        if (!categorySlugs.includes(required)) fail("courseworkCategories", `missing category "${required}"`);
    }
    unique(courses.map((course) => course.code), "courses.code");

    // ---- current interests ----
    each(input.currentRotation, "currentRotation", (item, where) => {
        if (item?.cover !== undefined) {
            if (shape(item, where, { id: slug, label: text, value: text, href, coverLabel: text, cover: () => null })) {
                shape(item.cover, `${where}.cover`, { src: publicFile, width: size, height: size });
            }
        } else if (item?.currentFocus !== undefined) {
            shape(item, where, { id: slug, label: text, currentFocus: isTrue });
        } else {
            shape(item, where, {
                id: slug,
                label: text,
                value: text,
                href,
                statusType: oneOf(Object.keys(PROJECT_STATUSES)),
            });
        }
    });
    if (Array.isArray(input.currentRotation)) {
        unique(input.currentRotation.map((item) => item?.id), "currentRotation.id");
    }

    // ---- entertainment: a few chosen titles and nothing about them ----
    const title = (value) => (isSafeText(value, 200) ? null : "must be a short plain title");
    const titles = (value) =>
        Array.isArray(value) && value.length <= 3 && value.every((item) => !title(item))
            ? null
            : "must list at most three plain titles";
    const chosen = shape(input.entertainment, "entertainment", {
        tvShows: titles,
        currentlyWatching: (value) => (value === null ? null : title(value)),
        movies: titles,
        music: titles,
    });
    if (chosen) {
        for (const key of ["tvShows", "movies", "music"]) {
            if (Array.isArray(input.entertainment[key])) unique(input.entertainment[key], `entertainment.${key}`);
        }
    }

    // ---- synced data ----
    for (const [source, feed] of Object.entries(input.synced ?? {})) {
        for (const error of feedErrors(source, feed, input.syncSources?.[source])) {
            fail(`synced.${source}`, `${error} (run npm run sync)`);
        }
    }

    // ---- independent learning (must stay separate from university courses) ----
    const courseKeys = new Set(
        courses.flatMap((course) => [course.code, course.name]).map((value) => String(value).toLowerCase())
    );
    each(input.independentLearning, "independentLearning", (entry, where) => {
        const ok = shape(
            entry,
            where,
            { id: slug, title: text, statusType: oneOf(Object.keys(LEARNING_STATUSES)) },
            {
                provider: text,
                url: httpsUrl,
                urlLabel: text,
                summary: text,
                focus: text,
                target: text,
                period: text,
                courses: list,
                topics: list,
                problemTarget: size,
            }
        );
        if (!ok) return;
        if (entry.courses !== undefined) {
            each(entry.courses, `${where}.courses`, (course, at) => {
                if (shape(course, at, { id: slug, title: text, url: httpsUrl, modules: list })) {
                    each(course.modules, `${at}.modules`, (module, moduleAt) =>
                        shape(module, moduleAt, { id: slug, title: text })
                    );
                }
            });
        }
        if (entry.topics !== undefined) {
            each(entry.topics, `${where}.topics`, (topic, at) => shape(topic, at, { id: slug, title: text }));
            if (entry.problemTarget === undefined) fail(`${where}.problemTarget`, "is required with topics");
        }
        if (ok && courseKeys.has(String(entry.title).trim().toLowerCase())) {
            fail(`${where}.title`, `"${entry.title}" is already listed as university coursework`);
        }
    });
    if (Array.isArray(input.independentLearning)) {
        unique(input.independentLearning.map((entry) => entry?.id), "independentLearning.id");
    }

    // ---- learning progress: only records that match the curriculum ----
    const goals = (Array.isArray(input.independentLearning) ? input.independentLearning : []).filter(Boolean);
    const allCourses = goals.flatMap((goal) => goal.courses ?? []);
    const moduleIds = allCourses.flatMap((course) => course?.modules ?? []).map((module) => module?.id);
    const topicIds = goals.flatMap((goal) => goal.topics ?? []).map((topic) => topic?.id);
    unique(allCourses.map((course) => course?.id), "independentLearning.courses.id");
    unique(moduleIds, "independentLearning.modules.id");
    unique(topicIds, "independentLearning.topics.id");

    // A day of slack, since the build may run in an earlier time zone than the record.
    const latest = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    const pastDay = (value) => day(value) ?? (value > latest ? "is in the future" : null);
    const known = (ids, what) => (value) => (ids.includes(value) ? null : `no ${what} with id "${value}"`);

    const progressOk = shape(input.progress, "progress", {
        solvedProblems: list,
        completedModules: list,
        milestones: list,
    });
    if (!progressOk) return errors;

    const solved = Array.isArray(input.progress.solvedProblems) ? input.progress.solvedProblems : [];
    const finished = Array.isArray(input.progress.completedModules) ? input.progress.completedModules : [];
    each(solved, "progress.solvedProblems", (problem, at) =>
        shape(problem, at, { slug, title: text, topic: known(topicIds, "topic"), solvedOn: pastDay })
    );
    unique(solved.map((problem) => problem?.slug), "progress.solvedProblems.slug");
    each(finished, "progress.completedModules", (record, at) =>
        shape(record, at, { module: known(moduleIds, "module"), completedOn: pastDay }, { learned: textList })
    );
    unique(finished.map((record) => record?.module), "progress.completedModules.module");
    each(input.progress.milestones, "progress.milestones", (entry, at) =>
        shape(entry, at, { goal: known(goals.map((goal) => goal.id), "goal"), date: pastDay, title: text })
    );

    // A goal's status may not contradict its records.
    for (const goal of goals) {
        const topics = (goal.topics ?? []).map((topic) => topic.id);
        const modules = (goal.courses ?? []).flatMap((course) => course.modules ?? []).map((m) => m.id);
        const count = solved.filter((problem) => topics.includes(problem?.topic)).length;
        const done = finished.filter((record) => modules.includes(record?.module)).length;
        const at = `independentLearning.${goal.id}.statusType`;

        if (goal.statusType === "planned" && count + done > 0) fail(at, "is planned but has progress records");
        if (goal.statusType === "completed" && (done < modules.length || count < (goal.problemTarget ?? 0))) {
            fail(at, "is completed but the records fall short");
        }
    }

    // ---- leadership and experience ----
    each(input.experience, "experience", (entry, where) => {
        const ok = shape(
            entry,
            where,
            { id: slug, kind: oneOf(["leadership", "experience"]), organization: text, role: text, summary: text },
            { startDate: month, endDate: month, highlights: textList, url: httpsUrl }
        );
        if (ok && entry.startDate && entry.endDate && entry.endDate < entry.startDate) {
            fail(`${where}.endDate`, "is before startDate");
        }
    });
    if (Array.isArray(input.experience)) {
        unique(input.experience.map((entry) => entry?.id), "experience.id");
    }

    // ---- nothing sensitive in any published string; no email besides the public contact one ----
    const publicEmail = input.profile?.contact?.email;
    (function scan(value, where) {
        if (typeof value === "string") {
            for (const [what, pattern] of SENSITIVE) {
                if (pattern.test(value)) fail(where, `looks like it contains ${what}`);
            }
            const emails = value.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
            if (emails.some((email) => email !== publicEmail)) {
                fail(where, "contains an email address other than profile.contact.email");
            }
        } else if (value && typeof value === "object") {
            for (const [key, child] of Object.entries(value)) scan(child, `${where}.${key}`);
        }
    })(input, "content");

    return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const errors = validateContent(content);

    if (errors.length) {
        console.error(`Content validation failed (${errors.length}):\n  ${errors.join("\n  ")}`);
        process.exit(1);
    }

    // A warning, not an error: a passing date must not block a deployment.
    const today = new Date().toISOString().slice(0, 10);
    for (const course of content.courseworkCategories.flatMap((category) => category.courses)) {
        if (course.statusType === "planned" && TERMS[course.term].ends < today) {
            console.warn(`Hidden until its status is confirmed: ${course.code} (${TERMS[course.term].label}).`);
        }
    }

    console.log("Content validation passed.");
}
