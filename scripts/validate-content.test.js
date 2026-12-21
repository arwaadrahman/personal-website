// Negative tests: each case breaks a copy of the real content and expects rejection.

import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import { buildLearning } from "../src/content/learningProgress.js";
import { publicRoutes } from "../src/content/routes.js";
import { buildSitemap } from "./sitemap.js";
import { content, validateContent } from "./validate-content.js";
import contentPlugin from "./vite-plugin-content.js";

function rejects(name, mutate, expected) {
    test(`rejects ${name}`, () => {
        const copy = structuredClone(content);
        mutate(copy);
        const errors = validateContent(copy);
        assert.ok(
            errors.some((error) => expected.test(error)),
            `expected an error matching ${expected}, got:\n${errors.join("\n") || "(none)"}`
        );
    });
}

const project = (copy) => copy.projects[0];
const course = (copy) => copy.courseworkCategories[0].courses[0];
const entry = { id: "x", title: "A course I took online", statusType: "planned" };
const role = { id: "x", kind: "leadership", organization: "Org", role: "Role", summary: "Summary" };

test("accepts the real content", () => {
    assert.deepEqual(validateContent(content), []);
});

// required fields
rejects("a missing project title", (c) => delete project(c).title, /title: is required/);
rejects("a blank summary", (c) => (project(c).summary = "  "), /summary: must be a non-empty string/);
rejects("an empty tool list", (c) => (project(c).tools = []), /tools: must not be empty/);
rejects("a missing course name", (c) => delete course(c).name, /name: is required/);

// slugs and duplicates
rejects("an uppercase slug", (c) => (project(c).slug = "Policy Analysis"), /slug: must be a lowercase/);
rejects("a duplicate project slug", (c) => c.projects.push({ ...project(c), featured: false, title: "Other" }), /projects.slug: duplicate/);
rejects("a duplicate project title", (c) => c.projects.push({ ...project(c), featured: false, slug: "other" }), /projects.title: duplicate/);
rejects("a duplicate course across categories", (c) => c.courseworkCategories[1].courses.push({ ...course(c) }), /courses.code: duplicate/);
rejects("a duplicate rotation id", (c) => c.currentRotation.push({ ...c.currentRotation[0] }), /currentRotation.id: duplicate/);

// status values
rejects("a misspelled project status", (c) => (project(c).statusType = "in progress"), /statusType: must be one of/);
rejects("an unknown course status", (c) => (course(c).statusType = "done"), /statusType: must be one of/);

// cross-references
rejects("a related project that does not exist", (c) => (c.courseworkCategories[0].relatedProjects = [{ slug: "nope" }]), /no project with slug "nope"/);
rejects("a hand-written headline on the current-focus snapshot", (c) => (c.profile.snapshot[2].headline = "Old"), /headline: is not an allowed field/);
rejects("two current-focus projects", (c) => (c.projects[0].currentFocus = true), /current focus \(found 2\)/);
rejects("an outside service attached to a missing layer", (c) => (project(c).architecture.external[0].layer = "Cloud"), /no layer named "Cloud"/);
rejects("a milestone with an impossible date", (c) => (c.projects.find((p) => p.milestones).milestones[0].date = "2026-02-30"), /real date/);
rejects("an unknown field on a case study item", (c) => (project(c).caseStudy[1].items[0].metric = "99%"), /metric: is not an allowed field/);
rejects("a link to a route that does not exist", (c) => (c.currentRotation[0].href = "/nope"), /not a public route or file/);
rejects("a missing image file", (c) => (c.currentRotation.find((item) => item.cover).cover.src = "/current-rotation/nope.jpg"), /file not found/);

// structure
rejects("two featured projects", (c) => (c.projects[1].featured = true), /exactly one project must be featured \(found 2\)/);
rejects("no featured project", (c) => delete project(c).featured, /found 0/);
rejects("a missing coursework category", (c) => c.courseworkCategories.pop(), /missing category "other-humanities"/);
rejects("a feature listed as both implemented and planned", (c) => (project(c).features = { implemented: ["Charts"], planned: ["charts"] }), /features: duplicate/);
rejects("university coursework listed as independent learning", (c) => c.independentLearning.push({ ...entry, title: "CSE 121" }), /already listed as university coursework/);
rejects("an impossible journal date", (c) => (project(c).journal = [{ date: "2026-02-30", title: "t", paragraphs: ["p"] }]), /real date/);
rejects("an end date before the start date", (c) => c.experience.push({ ...role, startDate: "2026-05", endDate: "2026-01" }), /is before startDate/);

// academic terms
rejects("a concluded course with no term", (c) => delete c.courseworkCategories[0].courses.find((x) => x.term).term, /term: is required/);
rejects("a planned course with no term", (c) => { course(c).statusType = "planned"; delete course(c).term; }, /term: is required for a planned course/);
rejects("a hidden flag that is not a boolean", (c) => (course(c).hidden = "yes"), /hidden: must be true or false/);
rejects("an unknown course status", (c) => (course(c).statusType = "maybe"), /statusType: must be one of/);
rejects("an unknown course field", (c) => (c.courseworkCategories[0].courses[0].plannedTerm = "winter-2027"), /plannedTerm: is not an allowed field/);
rejects("two courses with the same priority", (c) => (c.courseworkCategories[0].courses[1].priority = course(c).priority), /priority: duplicate/);
rejects("an unknown term", (c) => (course(c).term = "spring-1999"), /term: must be one of/);
rejects("a learning status borrowed from courses", (c) => (c.independentLearning = [{ id: "a", title: "A", statusType: "term-concluded" }]), /statusType/);

// independent learning
rejects("a completion percentage on a learning goal", (c) => (c.independentLearning[0].progress = "40%"), /progress: is not an allowed field/);
rejects("an insecure course link", (c) => (c.independentLearning[0].url = "http://example.com"), /https/);

// privacy and security
rejects("a grade on a course record", (c) => (course(c).grade = "4.0"), /grade: is not an allowed field/);
rejects("a résumé link while the download is withdrawn", (c) => (c.profile.contact.resume = "/favicon.png"), /resume: is not an allowed field/);
rejects("a phone field on the profile", (c) => (c.profile.phone = "x"), /phone: is not an allowed field/);
rejects("a phone number inside text", (c) => (c.profile.more = "Call 206-555-0134"), /phone number/);
rejects("a second email address", (c) => (c.profile.more = "Write to someone@example.org"), /email address other than/);
rejects("something shaped like an access token", (c) => (project(c).details = `ghp_${"a".repeat(36)}`), /token or key/);
rejects("a javascript: link", (c) => (project(c).links = [{ label: "x", url: "javascript:alert(1)" }]), /https/);
rejects("a plain http link", (c) => (project(c).links = [{ label: "x", url: "http://example.com" }]), /https/);
rejects("a protocol-relative link", (c) => (project(c).links = [{ label: "x", url: "//example.com" }]), /https/);
rejects("a URL carrying credentials", (c) => (project(c).links = [{ label: "x", url: "https://u:p@example.com" }]), /without credentials/);
rejects("a media path escaping public/", (c) => (project(c).media = [{ src: "/../package.json", alt: "a", width: 1, height: 1 }]), /inside public/);

test("sitemap lists every static route and every project once", () => {
    const routes = publicRoutes(content.projects);
    const xml = buildSitemap(content.siteUrl, routes);
    const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

    assert.equal(locations.length, content.staticRoutes.length + content.projects.length);
    assert.equal(new Set(locations).size, locations.length);
    for (const item of content.projects) {
        assert.ok(locations.includes(`${content.siteUrl}/projects/${item.slug}`));
    }
});

test("the build step fails on invalid content and passes on the real content", () => {
    const run = (input) => {
        const context = {
            error(message) {
                throw new Error(message);
            },
        };
        contentPlugin(input).buildStart.call(context);
    };
    const broken = structuredClone(content);
    broken.projects[0].statusType = "shipped";

    assert.throws(() => run(broken), /Content validation failed/);
    assert.doesNotThrow(() => run(content));
});

// learning progress
const solved = { slug: "two-sum", title: "Two Sum", topic: "arrays-hashing" };
const done = { module: "supervised-1" };
const problems = (...records) => (c) => (c.progress.solvedProblems = records);

rejects("a problem recorded twice", problems(solved, solved), /duplicate "two-sum"/);
rejects("a problem under an unknown topic", problems({ ...solved, topic: "graphs" }), /no topic/);
rejects("a solved date on a problem", problems({ ...solved, solvedOn: "2026-01-02" }), /solvedOn: is not an allowed field/);
rejects("a completion date on a module", (c) => (c.progress.completedModules = [{ ...done, completedOn: "2026-01-02" }]), /completedOn: is not an allowed field/);
rejects("a date on a milestone", (c) => (c.progress.milestones = [{ goal: "python-problem-solving", title: "T", date: "2026-01-02" }]), /date: is not an allowed field/);
rejects("a username on a problem", problems({ ...solved, username: "someone" }), /username: is not an allowed field/);
rejects("a module that is not in the curriculum", (c) => (c.progress.completedModules = [{ ...done, module: "x-1" }]), /no module/);
rejects("a milestone for an unknown goal", (c) => (c.progress.milestones = [{ goal: "x", date: "2026-01-02", title: "T" }]), /no goal/);
rejects("a completed goal without the records", (c) => (c.independentLearning[0].statusType = "completed"), /fall short/);
rejects("progress on a planned goal", (c) => {
    c.independentLearning[0].statusType = "planned";
    c.progress.completedModules = [done];
}, /planned but has progress/);

test("accepts valid progress records", () => {
    const copy = structuredClone(content);
    copy.progress = { solvedProblems: [solved], completedModules: [done], milestones: [] };
    assert.deepEqual(validateContent(copy), []);
});

test("shows no progress until something is recorded, then counts only records", () => {
    const none = { solvedProblems: [], completedModules: [], milestones: [] };
    const empty = buildLearning(content.independentLearning, none);
    assert.deepEqual(empty.map((goal) => goal.progress), [null, null]);

    const later = { ...solved, slug: "valid-anagram" };
    const [ml, python] = buildLearning(content.independentLearning, {
        ...none,
        solvedProblems: [solved, later],
        completedModules: [done],
    });
    assert.equal(ml.progress, "1 of 10 modules completed");
    assert.equal(python.progress, "2 of 25 problems solved");
    assert.deepEqual(python.topics[0].problems.map((p) => p.slug), ["two-sum", "valid-anagram"]);
    assert.equal(python.topics[0].problems[0].url, "https://leetcode.com/problems/two-sum/");
});

// favorites
rejects("a fourth favorite show", (c) => c.entertainment.tvShows.push("Another"), /at most three/);
rejects("a rating on a favorite", (c) => (c.entertainment.movies = [{ title: "A", rating: 5 }]), /plain titles/);
rejects("an extra entertainment field", (c) => (c.entertainment.watched = ["A"]), /watched: is not an allowed field/);
rejects("a repeated favorite", (c) => (c.entertainment.artists = ["A", "a"]), /duplicate/);

test("no synced data ships with the site", () => {
    assert.equal(fs.existsSync(new URL("../src/synced", import.meta.url)), false);
});
