// What visitors see must match the content records.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { academics, featuredProject, profile, projects, rotationItems } from "../../src/content/index.js";
import { projectPath } from "../../src/content/routes.js";
import { PROJECT_STATUSES } from "../../src/content/statuses.js";
import { projectStatusStyle } from "../../src/components/projectStatusStyle.js";
import { validateContent, content } from "../../scripts/validate-content.js";
import { fixtureProject } from "./fixtures/projects.js";
import { startSite } from "./harness.js";

const NOTE_HEADINGS = Object.values(PROJECT_STATUSES).flatMap((status) => status.note?.heading ?? []);

describe("rendered content", () => {
    let site;
    let page;

    const texts = (selector) =>
        page.eval(`[...document.querySelectorAll("${selector}")].map((el) => el.textContent.trim())`);
    const projectView = async (slug) => {
        await page.goto(projectPath(slug));
        return page.eval(`({
            frame: document.querySelector(".projectFrame").className,
            status: document.querySelector(".projectStatusBanner span").textContent,
            headings: [...document.querySelectorAll(".pageSection h2")].map((h) => h.textContent),
            text: document.querySelector("main").textContent,
        })`);
    };

    before(async () => {
        site = await startSite({ fixture: true });
        page = site.page;
    });
    after(() => site?.close());

    test("the fixture record is itself valid", () => {
        assert.deepEqual(validateContent({ ...content, projects: [...content.projects, fixtureProject] }), []);
    });

    test("the home page features the featured project", async () => {
        await page.goto("/");
        assert.equal(
            await page.eval(`document.querySelector(".highlightTile").getAttribute("href")`),
            projectPath(featuredProject.slug)
        );
        assert.deepEqual(await texts(".highlightTile h2"), [featuredProject.shortTitle]);
        assert.deepEqual(await texts(".highlightReveal p"), [featuredProject.summary]);
        assert.deepEqual(await texts(".rotationButton span"), rotationItems.map((item) => item.label));
    });

    test("the About page shows the profile", async () => {
        await page.goto("/about");
        const main = await page.eval(`document.querySelector("main").textContent`);

        for (const value of [profile.intro, profile.rotationIntro, profile.more, ...profile.snapshot.map((b) => b.body)]) {
            assert.ok(main.includes(value), value);
        }
    });

    test("coursework shows every category and course", async () => {
        await page.goto("/coursework");
        const shown = await page.eval(
            `[...document.querySelectorAll(".courseworkCard")].map((card) => [card.querySelector("h2").textContent, card.querySelectorAll(".coursePill").length])`
        );

        assert.deepEqual(shown, academics.map((category) => [category.area, category.courses.length]));
    });

    test("each project page shows its record, status style and status note", async () => {
        for (const project of projects) {
            const view = await projectView(project.slug);
            const note = PROJECT_STATUSES[project.statusType].note;

            assert.ok(view.text.includes(project.details), project.slug);
            assert.equal(view.status, project.status, project.slug);
            assert.ok(view.frame.includes(projectStatusStyle(project.statusType).frame), project.slug);
            assert.deepEqual(
                view.headings.filter((heading) => NOTE_HEADINGS.includes(heading)),
                note ? [note.heading] : [],
                project.slug
            );
        }
    });

    test("a status without its own style is neutral and claims nothing", async () => {
        const view = await projectView(fixtureProject.slug);

        assert.ok(view.frame.includes("projectNeutral"));
        assert.equal(view.status, "Completed");
        assert.deepEqual(view.headings.filter((heading) => NOTE_HEADINGS.includes(heading)), []);
    });

    test("optional project fields render", async () => {
        const view = await projectView(fixtureProject.slug);

        assert.deepEqual(view.headings, ["Implemented", "Planned", "Screenshots and diagrams", "Problem", "Development journal"]);
        assert.equal(await page.eval(`document.querySelector(".projectFigure img").alt`), "Fixture shot");
        assert.equal(await page.eval(`document.querySelector("time").dateTime`), "2026-01-02");
    });

    test("external project links are safe and markup in content stays text", async () => {
        const view = await projectView(fixtureProject.slug);
        const link = await page.eval(
            `(() => { const a = document.querySelector('.projectLinks a[href^="https:"]'); return [a.target, a.rel]; })()`
        );

        assert.deepEqual(link, ["_blank", "noreferrer"]);
        assert.ok(view.text.includes("<img src=x onerror=alert(1)>"));
        assert.equal(await page.eval(`document.querySelectorAll('.pageSection img[src="x"]').length`), 0);
    });
});
