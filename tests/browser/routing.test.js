import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { profile, projects, rotationItems } from "../../src/content/index.js";
import { projectPath, publicRoutes, SITE_URL } from "../../src/content/routes.js";
import { startSite } from "./harness.js";

describe("routing", () => {
    let site;
    let page;

    const h1 = () => page.eval(`document.querySelector("h1")?.textContent`);
    const pathname = () => page.eval("location.pathname");
    const clickLink = async (selector, href) => {
        await page.eval(
            `[...document.querySelectorAll("${selector}")].find((a) => a.getAttribute("href") === "${href}").click()`
        );
        await page.sleep(300);
    };

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("every route loads directly", async () => {
        const expected = [
            ["/about", profile.name],
            ["/coursework", "Coursework"],
            ...projects.map((project) => [projectPath(project.slug), project.title]),
            ["/projects/does-not-exist", "That project does not exist yet."],
            ["/totally/unknown", "That page does not exist."],
        ];

        for (const [urlPath, heading] of expected) {
            await page.goto(urlPath);
            assert.equal(await h1(), heading, urlPath);
        }
    });

    test("a refresh stays on the same route", async () => {
        await page.goto("/coursework");
        await page.reload();
        assert.equal(await pathname(), "/coursework");
        assert.equal(await h1(), "Coursework");
    });

    test("page metadata is present", async () => {
        await page.goto("/");
        assert.equal(await page.eval("document.title"), `${profile.name} — Personal Portfolio`);

        for (const selector of [
            'meta[property="og:title"]',
            "link[rel=canonical]",
            "meta[name=description]",
        ]) {
            assert.ok(await page.eval(`!!document.querySelector('${selector}')`), selector);
        }
    });

    test("the sitemap lists every public route and each one renders", async () => {
        const xml = await (await fetch(`${site.origin}/sitemap.xml`)).text();
        const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
        const routes = publicRoutes(projects).map((route) => route.path);

        assert.deepEqual(listed.sort(), routes.map((route) => SITE_URL + route).sort());

        for (const route of routes) {
            await page.goto(route);
            assert.doesNotMatch((await h1()) ?? "does not exist", /does not exist/, route);
        }
    });

    test("internal links navigate without reloading the page", async () => {
        const internal = rotationItems.find((item) => item.href.startsWith("/projects/"));

        await page.goto("/");
        await page.eval("window.__marker = 1");
        await clickLink(".rotationButton", internal.href);
        assert.equal(await pathname(), internal.href);
        assert.equal(await page.eval("window.__marker"), 1);

        await page.eval(`document.querySelector('.mainNav a[href="/coursework"]').click()`);
        await page.sleep(300);
        assert.equal(await pathname(), "/coursework");
        assert.equal(await page.eval("window.__marker"), 1);
    });

    test("external links open in a new tab without a referrer", async () => {
        await page.goto("/about");
        const external = await page.eval(
            `[...document.querySelectorAll(".aboutRotationCard")].filter((a) => a.getAttribute("href").startsWith("http")).map((a) => [a.target, a.rel])`
        );

        assert.equal(
            external.length,
            rotationItems.filter((item) => item.href.startsWith("http")).length
        );
        for (const link of external) assert.deepEqual(link, ["_blank", "noreferrer"]);
    });

    test("following a link scrolls back to the top", async () => {
        const internal = rotationItems.find((item) => item.href.startsWith("/projects/"));

        await page.goto("/about");
        await page.eval(`window.scrollTo({ top: 400, behavior: "instant" })`);
        await page.sleep(200);
        assert.ok((await page.eval("window.scrollY")) > 0);

        await clickLink(".aboutRotationCard", internal.href);
        assert.equal(await page.eval("window.scrollY"), 0);
    });
});
