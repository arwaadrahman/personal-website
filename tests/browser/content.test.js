// What visitors see must match the content records.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import {
    academics,
    concludedTerms,
    currentFocusProject,
    experience,
    featuredProject,
    learning,
    otherProjects,
    profile,
    projects,
    rotationItems,
    showcaseProjects,
} from "../../src/content/index.js";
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
            jumps: [...document.querySelectorAll(".jumpList a")].map((a) => a.getAttribute("href")),
            ids: [...document.querySelectorAll("section.pageSection")].map((s) => "#" + s.id),
            implemented: [...document.querySelectorAll(".feature-implemented li")].map((li) => li.textContent),
            planned: [...document.querySelectorAll(".feature-planned li")].map((li) => li.textContent),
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
            const note = project.statusNote;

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

        assert.deepEqual(view.headings, ["Problem", "Features", "Development journal", "Screenshots and diagrams"]);
        assert.deepEqual([view.implemented, view.planned], [["Built thing"], ["Later thing"]]);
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

    test("Ion OS is the flagship and RooMe the current focus", async () => {
        assert.equal(featuredProject.slug, "ion-os");
        assert.equal(currentFocusProject.slug, "roome");

        await page.goto("/about");
        const main = await page.eval(`document.querySelector("main").textContent`);
        assert.ok(main.includes(`Currently building${currentFocusProject.title}`));
        assert.equal(
            await page.eval(`document.querySelector('.aboutRotationCard[href="${projectPath("roome")}"] strong')?.textContent`),
            "RooMe"
        );
    });

    test("the projects page leads with the showcases and lists the rest", async () => {
        await page.goto("/projects");

        assert.deepEqual(await texts(".showcaseCard h2"), showcaseProjects.map((p) => p.title));
        // The test build adds the fixture record to the smaller projects.
        assert.deepEqual(await texts(".moreProjects strong"), [...otherProjects, fixtureProject].map((p) => p.title));
        assert.deepEqual(await texts(".showcaseFlagship h2"), [featuredProject.title]);
        assert.equal(
            await page.eval(`document.querySelectorAll(".stackStrip li").length`),
            featuredProject.architecture.layers.length
        );
    });

    test("showcase pages keep implemented and planned features apart", async () => {
        for (const project of showcaseProjects) {
            const view = await projectView(project.slug);

            assert.deepEqual(view.implemented, project.features.implemented ?? [], project.slug);
            assert.deepEqual(view.planned, project.features.planned ?? [], project.slug);
            assert.deepEqual(view.jumps, view.jumps.length ? view.ids : [], project.slug);
        }

        const roome = await projectView("roome");
        assert.deepEqual(roome.implemented, []);
    });

    test("Ion OS shows its architecture, challenges and dated milestones", async () => {
        const view = await projectView("ion-os");

        assert.ok(view.jumps.includes("#system-architecture"));
        assert.deepEqual(
            await texts(".archLayer strong"),
            featuredProject.architecture.layers.map((layer) => layer.name)
        );
        assert.deepEqual(
            await texts(".archExternal strong"),
            featuredProject.architecture.external.map((item) => item.name)
        );
        assert.equal(
            await page.eval(`document.querySelectorAll(".timeline time").length`),
            featuredProject.milestones.length
        );
        // No screenshots exist yet, so there is no empty media section.
        assert.equal(await page.eval(`document.querySelectorAll(".projectFigure").length`), 0);
    });

    // Stays until the owner approves public access to that repository.
    test("no page links to the Ion OS repository", async () => {
        for (const route of ["/", "/projects", projectPath("ion-os")]) {
            await page.goto(route);
            const hrefs = await page.eval(`[...document.querySelectorAll("a[href]")].map((a) => a.href)`);
            assert.deepEqual(hrefs.filter((href) => /github\.com\/[^/]+\/ionos/i.test(href)), [], route);
        }
    });

    test("an old synced feed is not called stale and renders its text inertly", async () => {
        await page.goto("/about");

        assert.equal(await page.eval(`document.querySelector("#recent-films").dataset.state`), "ready");
        assert.doesNotMatch((await texts("#recent-films")).join(""), /out of date|stale/i);
        assert.deepEqual(await texts("#recent-films li a"), ["<img src=x onerror=alert(1)>"]);
        assert.equal(await page.eval(`document.querySelectorAll("#recent-films img").length`), 0);
        assert.equal(
            await page.eval(`document.querySelector("#recent-films .filmRating").getAttribute("aria-label")`),
            "Rated 3.5 out of 5"
        );
    });

    test("a feed that never synced shows an unavailable state", async () => {
        await page.goto("/projects");

        assert.equal(await page.eval(`document.querySelector("#recent-development").dataset.state`), "unavailable");
        assert.deepEqual(await texts("#recent-development .syncedNote"), ["Not available right now."]);
    });

    test("favorites show ranks, ties and optional genres as plain text", async () => {
        await page.goto("/about");

        assert.deepEqual(await texts("#favorite-shows li > span:first-child"), [
            "1. Synthetic Show With A Deliberately Long Title For Wrapping",
            "2. <b>Markup</b>",
            "2. Tied Show",
        ]);
        assert.deepEqual(await texts("#favorite-shows .syncedDetail"), [
            "Drama, Comedy · My rating 9.5",
            "My rating 8",
            "My rating 8",
        ]);
        assert.equal(await page.eval(`document.querySelectorAll("#favorite-shows b, #favorite-shows a").length`), 0);
    });

    test("a concluded term does not claim completion", async () => {
        await page.goto("/coursework");
        const shown = await texts(".course-term-concluded em");

        assert.equal(shown.length, concludedTerms.flatMap((term) => term.courses).length);
        for (const label of shown) assert.match(label, /Term concluded$/);
        assert.match((await texts(".termArchive")).join(""), /does not indicate a result/);
    });

    test("the learning page shows each goal's status, with no invented progress", async () => {
        await page.goto("/learning");

        assert.deepEqual(await texts(".learningCard h2"), learning.map((entry) => entry.title));
        assert.deepEqual(await texts(".learningStatus"), learning.map((entry) => entry.status));
        const main = await page.eval(`document.querySelector("main").textContent`);
        assert.ok(main.includes("25 practice problems"));
        assert.doesNotMatch(main, /\d+\s*%|certificate/i);
    });

    test("the About page shows leadership from the experience records", async () => {
        await page.goto("/about");

        assert.deepEqual(
            await texts("#leadership h3"),
            experience.map((entry) => `${entry.role}, ${entry.organization}`)
        );
        assert.deepEqual(
            await texts("#leadership .experienceHighlight"),
            experience.flatMap((entry) => entry.highlights ?? [])
        );
    });

    test("the home page summarizes projects, learning and leadership below the tiles", async () => {
        await page.goto("/");

        assert.deepEqual(await texts(".homeProjectList h3"), showcaseProjects.map((p) => p.title));
        assert.deepEqual(
            await texts("[aria-labelledby=home-learning] h3"),
            learning.map((entry) => entry.title)
        );
        assert.deepEqual(
            await texts("[aria-labelledby=home-leadership] h3"),
            experience.map((entry) => entry.organization)
        );
    });
});
