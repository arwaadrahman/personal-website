import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";

import { profile } from "../../src/content/index.js";
import { startSite } from "./harness.js";

describe("contact dialog", () => {
    let site;
    let page;

    const isOpen = () => page.eval(`!!document.querySelector("[role=dialog]")`);
    const focused = () =>
        page.eval(`(() => {
            const el = document.activeElement;
            return el.getAttribute("aria-label") || el.textContent.trim();
        })()`);
    const focusIsOn = (selector) =>
        page.eval(`document.activeElement === document.querySelector("${selector}")`);
    const openFromConnect = async () => {
        await page.eval(`document.querySelector(".connectButton").focus()`);
        await page.key("Enter", { wait: 200 });
    };
    const close = () => page.key("Escape", { wait: 200 });

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    beforeEach(async () => {
        await page.desktop();
        await page.emulate({ "prefers-color-scheme": "light" });
        await page.goto("/");
    });

    test("is a labelled modal that takes focus", async () => {
        await openFromConnect();

        const dialog = await page.eval(`(() => {
            const el = document.querySelector("[role=dialog]");
            return {
                modal: el.getAttribute("aria-modal"),
                title: document.getElementById(el.getAttribute("aria-labelledby"))?.textContent,
            };
        })()`);

        assert.deepEqual(dialog, { modal: "true", title: `Contact ${profile.name.split(" ")[0]}` });
        assert.equal(await focused(), "Close contact dialog");
    });

    test("links to the published contact details", async () => {
        await openFromConnect();
        const links = await page.eval(
            `[...document.querySelectorAll("[role=dialog] a")].map((a) => a.getAttribute("href"))`
        );
        const { email, github, linkedin } = profile.contact;

        assert.deepEqual(links, [`mailto:${email}`, github, linkedin]);
    });

    test("the close button stays clear of the email block on phones", async () => {
        for (const width of [320, 390]) {
            await page.touch(width, 700);
            await page.goto("/");
            await page.eval(`document.querySelector(".mobileMenuButton").click()`);
            await page.until(`!!document.querySelector(".mobileConnectNavButton")`);
            await page.eval(`document.querySelector(".mobileConnectNavButton").click()`);
            await page.until(`!!document.querySelector("[role=dialog]")`);
            const gap = await page.eval(
                `document.querySelector(".emailBlock").getBoundingClientRect().top - document.querySelector(".modalClose").getBoundingClientRect().bottom`
            );
            assert.ok(gap >= 6, `${width}px: gap ${gap}`);
        }
    });

    test("keeps Tab and Shift+Tab inside the dialog", async () => {
        await openFromConnect();

        const order = [await focused()];
        for (let i = 0; i < 4; i++) {
            await page.key("Tab");
            order.push(await focused());
        }

        assert.equal(order[4], order[0]);
        assert.equal(new Set(order).size, 4);
        assert.ok(
            await page.eval(
                `document.querySelector("[role=dialog]").contains(document.activeElement)`
            )
        );

        await page.key("Tab", { shift: true });
        assert.equal(await focused(), order[3]);
    });

    test("Escape closes it and restores focus", async () => {
        await openFromConnect();
        await close();
        assert.equal(await isOpen(), false);
        assert.ok(await focusIsOn(".connectButton"));
    });

    test("the overlay and the close button both close it", async () => {
        await openFromConnect();
        await page.eval(`document.querySelector(".modalOverlay").click()`);
        await page.sleep(150);
        assert.equal(await isOpen(), false);
        assert.ok(await focusIsOn(".connectButton"));

        await openFromConnect();
        await page.key("Enter", { wait: 150 });
        assert.equal(await isOpen(), false);
    });

    test("a mouse-opened dialog restores focus to Connect", async () => {
        await page.click(await page.center(".connectButton"));
        await page.sleep(200);
        await close();
        assert.ok(await focusIsOn(".connectButton"));
    });

    test("a re-render while open does not move focus", async () => {
        await openFromConnect();
        await page.key("Tab");
        const beforeChange = await focused();

        await page.emulate({ "prefers-color-scheme": "dark" });
        await page.sleep(200);

        assert.equal(await isOpen(), true);
        assert.equal(await focused(), beforeChange);
    });

    test("opened from the mobile menu, returns focus to the Menu button", async () => {
        await page.desktop(390, 844);
        await page.goto("/");
        await page.eval(`document.querySelector(".mobileMenuButton").focus({ focusVisible: true })`);
        await page.key("Enter");
        await page.eval(
            `document.querySelector(".mobileConnectNavButton").focus({ focusVisible: true })`
        );
        await page.key("Enter", { wait: 200 });
        assert.equal(await isOpen(), true);
        assert.equal(await focused(), "Close contact dialog");

        await close();
        assert.equal(await isOpen(), false);
        assert.ok(await focusIsOn(".mobileMenuButton"));
    });
});
