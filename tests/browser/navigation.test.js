import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";

import { startSite } from "./harness.js";

describe("navigation", () => {
    let site;
    let page;

    const dropdown = () =>
        page.eval(`(() => {
            const button = document.querySelector(".navDropdown button");
            return {
                expanded: button.getAttribute("aria-expanded"),
                shown: getComputedStyle(document.querySelector(".dropdownMenu")).visibility,
                onButton: document.activeElement === button,
                inMenu: !!document.activeElement.closest(".dropdownMenu"),
            };
        })()`);

    const mobileMenu = () =>
        page.eval(`(() => {
            const button = document.querySelector(".mobileMenuButton");
            return {
                expanded: button.getAttribute("aria-expanded"),
                label: button.getAttribute("aria-label"),
                focused: document.activeElement === button,
            };
        })()`);

    const assertDropdown = async (open) => {
        const state = await dropdown();
        assert.equal(state.expanded, String(open));
        assert.equal(state.shown, open ? "visible" : "hidden");
    };

    const openWithKeyboard = async () => {
        for (let i = 0; i < 6 && !(await dropdown()).onButton; i++) await page.key("Tab");
        await page.key("Enter", { wait: 300 });
    };

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    beforeEach(async () => {
        await page.desktop();
        await page.move(5, 700);
        await page.goto("/about");
    });

    test("the Projects button names the menu it controls", async () => {
        assert.equal(
            await page.eval(
                `!!document.getElementById(document.querySelector(".navDropdown button").getAttribute("aria-controls"))`
            ),
            true
        );
        await assertDropdown(false);
    });

    test("keyboard: Enter opens, Tab moves in, Escape returns to the button", async () => {
        await openWithKeyboard();
        await assertDropdown(true);

        await page.key("Tab");
        assert.ok((await dropdown()).inMenu);

        await page.key("Escape", { wait: 300 });
        await assertDropdown(false);
        assert.ok((await dropdown()).onButton);
    });

    test("keyboard: tabbing past the last link closes the menu", async () => {
        await openWithKeyboard();
        for (let i = 0; i < 12 && (await dropdown()).expanded === "true"; i++) await page.key("Tab");
        await page.sleep(300);
        await assertDropdown(false);
        assert.equal((await dropdown()).inMenu, false);
    });

    test("mouse: hover opens, click keeps it open, leaving closes it", async () => {
        const button = await page.center(".navDropdown button");

        await page.move(button.x, button.y);
        await page.sleep(300);
        await assertDropdown(true);

        await page.click(button);
        await page.sleep(300);
        await assertDropdown(true);

        await page.move(5, 700);
        await page.sleep(300);
        await assertDropdown(false);
    });

    test("touch: one tap opens and a tap outside closes", async () => {
        await page.touch(1366, 1024);
        await page.goto("/about");

        await page.tap(await page.center(".navDropdown button"));
        await page.sleep(350);
        await assertDropdown(true);

        await page.tap({ x: 40, y: 700 });
        await page.sleep(350);
        await assertDropdown(false);
    });

    test("the current page is marked with aria-current", async () => {
        const current = () =>
            page.eval(`document.querySelector('.mainNav a[aria-current="page"]')?.textContent ?? null`);

        assert.equal(await current(), null);
        await page.goto("/coursework");
        assert.equal(await current(), "Coursework");
    });

    test("mobile menu: opens and closes from the keyboard with matching labels", async () => {
        await page.desktop(390, 844);
        await page.goto("/");
        assert.deepEqual(await mobileMenu(), {
            expanded: "false",
            label: "Open navigation menu",
            focused: false,
        });

        await page.eval(`document.querySelector(".mobileMenuButton").focus({ focusVisible: true })`);
        await page.key("Enter");
        assert.equal((await mobileMenu()).expanded, "true");
        assert.equal((await mobileMenu()).label, "Close navigation menu");

        await page.key("Escape");
        assert.equal((await mobileMenu()).expanded, "false");
        assert.ok((await mobileMenu()).focused);
    });

    test("mobile menu: following a link navigates and closes the menu", async () => {
        await page.desktop(390, 844);
        await page.goto("/");
        await page.eval(`document.querySelector(".mobileMenuButton").click()`);
        await page.sleep(150);
        await page.eval(`document.querySelector('.mainNav a[href="/coursework"]').click()`);
        await page.sleep(300);

        assert.equal(await page.eval("location.pathname"), "/coursework");
        assert.equal((await mobileMenu()).expanded, "false");
    });
});
