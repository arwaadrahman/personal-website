import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";

import { startSite } from "./harness.js";

describe("theme persistence", () => {
    let site;
    let page;

    const theme = () =>
        page.eval(
            `document.querySelector(".appShell").classList.contains("themeDark") ? "dark" : "light"`
        );
    const stored = () => page.eval(`localStorage.getItem("theme")`);
    const toggle = async () => {
        await page.eval(`document.querySelector(".modeButton").click()`);
        await page.sleep(150);
    };
    const system = (value) => page.emulate({ "prefers-color-scheme": value });
    const becomes = (value) =>
        page.until(
            `document.querySelector(".appShell").classList.contains("themeDark") === ${value === "dark"}`,
            `theme is ${value}`
        );

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    beforeEach(async () => {
        await page.goto("/");
        await page.eval("localStorage.clear()");
        await system("light");
        await page.reload();
    });

    test("follows the system setting until the visitor chooses", async () => {
        assert.equal(await theme(), "light");
        await system("dark");
        await becomes("dark");
        assert.equal(await stored(), null);
        await system("light");
        await becomes("light");
    });

    test("an explicit choice is stored and survives reload and navigation", async () => {
        await toggle();
        assert.equal(await theme(), "dark");
        assert.equal(await stored(), "dark");

        await page.reload();
        assert.equal(await theme(), "dark");

        await page.eval(`document.querySelector('.mainNav a[href="/coursework"]').click()`);
        await page.sleep(300);
        assert.equal(await theme(), "dark");
    });

    test("an explicit choice beats later system changes", async () => {
        await toggle();
        await toggle();
        assert.equal(await stored(), "light");

        await system("dark");
        assert.equal(await theme(), "light");
        await page.reload();
        assert.equal(await theme(), "light");
    });

    test("an invalid stored value is ignored", async () => {
        await page.eval(`localStorage.setItem("theme", "garbage")`);
        await system("dark");
        await page.reload();
        assert.equal(await theme(), "dark");
    });

    test("one moon/sun button switches themes, with a matching label and icon", async () => {
        const root = () => page.eval(`document.documentElement.dataset.theme`);
        const button = () =>
            page.eval(`(() => {
                const el = document.querySelector(".modeButton");
                return { label: el.getAttribute("aria-label"), icon: el.querySelector("svg").dataset.icon };
            })()`);

        assert.equal(await page.eval(`document.querySelectorAll(".modeButton").length`), 1);
        assert.equal(await page.eval(`!!document.querySelector(".systemThemeButton")`), false);
        assert.equal(await root(), "light");
        assert.deepEqual(await button(), { label: "Switch to dark mode", icon: "moon" });

        await toggle();
        assert.equal(await root(), "dark");
        assert.deepEqual(await button(), { label: "Switch to light mode", icon: "sun" });

        await toggle();
        assert.equal(await root(), "light");
    });

    test("the first paint already has the right theme", async () => {
        await page.eval(`localStorage.setItem("theme", "dark")`);
        const early = await page.eval(
            `fetch("/").then((r) => r.text()).then((html) => html.includes('localStorage.getItem("theme")'))`
        );
        assert.ok(early, "index.html carries the pre-paint theme script");
        await page.reload();
        assert.equal(await page.eval(`document.documentElement.dataset.theme`), "dark");
    });
});
