import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { startSite } from "./harness.js";

const TAG_ROUTES = ["/", "/about", "/projects", "/projects/ion-os", "/coursework", "/learning"];

const centre = (selector) => `(() => {
    const box = document.querySelector("${selector}").getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + Math.min(box.height / 2, 70) };
})()`;

describe("one tag system", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("every tag has the same height, padding, type and shape on every page and width", async () => {
        for (const theme of ["light", "dark"]) {
            await page.emulate({ "prefers-color-scheme": theme });

            for (const width of [390, 1280]) {
                await page.desktop(width, 800);
                const seen = new Set();
                let count = 0;

                for (const route of TAG_ROUTES) {
                    await page.goto(route);
                    // Tags inside something that is not displayed (the phone's hidden rotation panel) have no size.
                    const tags = await page.eval(`[...document.querySelectorAll(".tag")].filter((el) => el.getBoundingClientRect().height > 0).map((el) => {
                        const s = getComputedStyle(el);
                        return [Math.round(el.getBoundingClientRect().height), s.fontSize, s.fontWeight, s.letterSpacing,
                            s.textTransform, s.lineHeight, s.borderTopWidth, s.borderTopStyle, s.borderTopLeftRadius,
                            s.paddingLeft, s.paddingRight, s.paddingTop, s.paddingBottom].join("|");
                    })`);
                    count += tags.length;
                    tags.forEach((tag) => seen.add(tag));
                }

                assert.ok(count > 30, `${count} tags found`);
                assert.equal(seen.size, 1, `tags differ in ${theme} at ${width}px: ${[...seen].join(" / ")}`);
                // Big enough to read on a hero: the old badge was 28px high with 10.9px type.
                const [height, font] = [...seen][0].split("|");
                assert.ok(Number(height) >= 34, `height ${height}`);
                assert.ok(parseFloat(font) >= 13, `font ${font}`);
            }
        }
        await page.emulate({ "prefers-color-scheme": "light" });
    });

    test("no page still uses an older badge, chip or label style", async () => {
        await page.desktop(1280, 800);

        for (const route of TAG_ROUTES) {
            await page.goto(route);
            const old = await page.eval(`[...document.querySelectorAll(
                ".homeBadge, .stagePill, .learningStatus, .rotationStatusPill, .tagRow, .projectMiniStatus, .weeklyHighlightLabel, .highlightLabel, .aboutMiniLabel, .cardStatus, .coursePill em"
            )].map((el) => el.className)`);
            assert.deepEqual(old, [], route);
        }
    });

    test("variants differ only by colour and the status dot", async () => {
        await page.desktop(1280, 800);
        const colours = {};

        for (const route of ["/", "/projects", "/learning", "/coursework"]) {
            await page.goto(route);
            const found = await page.eval(`[...document.querySelectorAll(".tag")].map((el) => ({
                variant: [...el.classList].find((name) => name.startsWith("tag--")),
                background: getComputedStyle(el).backgroundColor,
                dot: !!el.querySelector(".tagDot"),
                status: !!el.querySelector(".tagDot"),
            }))`);
            for (const tag of found) (colours[tag.variant] ??= new Set()).add(`${tag.background}|${tag.dot}`);
        }

        // Status tags carry a dot, the others do not.
        for (const variant of ["tag--progress", "tag--planned", "tag--complete"]) {
            assert.ok(colours[variant], variant);
            assert.ok([...colours[variant]].every((entry) => entry.endsWith("|true")), `${variant} has a dot`);
        }
        for (const variant of ["tag--neutral", "tag--accent"]) {
            assert.ok([...colours[variant]].every((entry) => entry.endsWith("|false")), `${variant} has no dot`);
        }
        const backgrounds = Object.values(colours).map((set) => [...set][0].split("|")[0]);
        assert.equal(new Set(backgrounds).size, backgrounds.length, "each variant has its own colour");
    });

    test("In progress on the Learning page has a colour and a dot", async () => {
        await page.desktop(1280, 800);
        await page.goto("/learning");
        const tags = await page.eval(`[...document.querySelectorAll(".learningCard > .tag")].map((el) => ({
            text: el.textContent.trim(), background: getComputedStyle(el).backgroundColor, dot: !!el.querySelector(".tagDot"),
        }))`);

        assert.ok(tags.length >= 2);
        for (const tag of tags) {
            assert.equal(tag.text, "In progress");
            assert.equal(tag.background, "rgb(255, 212, 81)");
            assert.ok(tag.dot);
        }
    });
});

describe("homepage heroes", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("two-column heroes are sized to their content, never the window", async () => {
        for (const [width, height] of [[1100, 700], [1440, 900], [1440, 1400], [1920, 1080]]) {
            await page.desktop(width, height);
            await page.goto("/");
            const tile = await page.eval(`Math.round(document.querySelector(".aboutTile").getBoundingClientRect().height)`);

            assert.ok(tile <= 480, `${tile}px at ${width}x${height}`);
            assert.ok(tile >= 380, `${tile}px at ${width}x${height}: room for the hover content`);
        }
    });

    test("stacked heroes are compact", async () => {
        for (const width of [768, 1024, 1080]) {
            await page.desktop(width, 800);
            await page.goto("/");
            const heights = await page.eval(`[".aboutTile", ".highlightTile"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().height))`);

            assert.ok(heights[0] <= 220, `About ${heights[0]}px at ${width}`);
            assert.ok(heights[1] <= 240, `Ion OS ${heights[1]}px at ${width}`);
        }
    });

    for (const [width, selector] of [[1100, ".aboutTile"], [1100, ".highlightTile"], [1440, ".aboutTile"], [1440, ".highlightTile"], [1920, ".aboutTile"], [1920, ".highlightTile"], [1024, ".aboutTile"], [1024, ".highlightTile"]]) {
        test(`nothing is clipped on ${selector} when opened at ${width}px`, async () => {
            await page.desktop(width, 900);
            await page.goto("/");
            const point = await page.eval(centre(selector));
            await page.move(point.x, point.y);
            await page.sleep(900);

            const result = await page.eval(`(() => {
                const tile = document.querySelector("${selector}");
                const box = tile.getBoundingClientRect();
                const visible = [...tile.querySelectorAll("h1, h2, p, .tag, .tileCTA, .rotationButton, .tileKicker")]
                    .filter((el) => { const s = getComputedStyle(el); return s.visibility !== "hidden" && +s.opacity > 0.9 && el.getBoundingClientRect().height > 0; });
                const outside = visible.filter((el) => {
                    const b = el.getBoundingClientRect();
                    return b.top < box.top - 1 || b.bottom > box.bottom + 1 || b.left < box.left - 1 || b.right > box.right + 1;
                }).map((el) => el.className || el.tagName);
                const overlapping = [];
                for (let i = 0; i < visible.length; i++) for (let j = i + 1; j < visible.length; j++) {
                    if (visible[i].contains(visible[j]) || visible[j].contains(visible[i])) continue;
                    const a = visible[i].getBoundingClientRect(), b = visible[j].getBoundingClientRect();
                    if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlapping.push([visible[i].className || visible[i].tagName, visible[j].className || visible[j].tagName]);
                }
                return { outside, overlapping, count: visible.length };
            })()`);

            assert.ok(result.count > 3, "the content is shown");
            assert.deepEqual(result.outside, [], "inside the tile");
            assert.deepEqual(result.overlapping, [], "no overlaps");
        });
    }
});

describe("Current Rotation on the About tile", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    const rotation = () =>
        page.eval(`(() => {
            const panel = document.querySelector(".rotationPanel");
            const s = getComputedStyle(panel);
            const box = panel.getBoundingClientRect();
            return { shown: s.display !== "none" && s.visibility !== "hidden" && +s.opacity > 0.9 && box.height > 40 };
        })()`);

    for (const width of [700, 901, 1024, 1080, 1081, 1440]) {
        test(`stays hidden until hover or keyboard focus with a mouse, at ${width}px`, async () => {
            await page.desktop(width, 800);
            await page.goto("/");
            await page.sleep(300);
            assert.equal((await rotation()).shown, false, "hidden at rest");

            const point = await page.eval(centre(".aboutTile"));
            await page.move(point.x, point.y);
            await page.sleep(700);
            assert.equal((await rotation()).shown, true, "shown on hover");

            await page.move(5, 5);
            await page.sleep(700);
            assert.equal((await rotation()).shown, false, "hidden again");

            await page.goto("/");
            for (let i = 0; i < 12; i++) {
                await page.key("Tab");
                if (await page.eval(`!!document.activeElement.closest(".aboutTile")`)) break;
            }
            await page.sleep(700);
            assert.equal((await rotation()).shown, true, "shown on keyboard focus");
        });
    }

    test("touch devices keep showing it on the stacked layout", async () => {
        await page.touch(1024, 768);
        await page.goto("/");
        await page.sleep(300);
        assert.equal((await rotation()).shown, true);
        await page.desktop();
    });
});

describe("navigation menu", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("the Projects dropdown omits Personal Website but the Projects page keeps it", async () => {
        await page.desktop(1280, 800);
        await page.goto("/");
        const point = await page.eval(centre(".navDropdown button"));
        await page.move(point.x, point.y);
        await page.sleep(400);
        const links = await page.eval(`[...document.querySelectorAll(".dropdownMenu a")].map((a) => a.textContent.trim())`);

        assert.deepEqual(links, ["All projects", "Ion OS", "RooMe"]);

        await page.goto("/projects");
        const titles = await page.eval(`[...document.querySelectorAll(".showcaseCard h2")].map((h) => h.textContent.trim())`);
        assert.deepEqual(titles, ["Ion OS", "RooMe", "Personal Website"]);
        // Its own page still exists.
        await page.goto("/projects/personal-website");
        assert.equal(await page.eval(`document.querySelector("h1").textContent`), "Personal Website");
    });
});

describe("Coursework, Projects and Learning pages", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("the intro paragraphs and group descriptions are gone", async () => {
        await page.desktop(1280, 800);

        for (const route of ["/coursework", "/projects", "/learning"]) {
            await page.goto(route);
            assert.equal(await page.eval(`document.querySelectorAll(".pageLead").length`), 0, route);
        }

        await page.goto("/coursework");
        assert.equal(await page.eval(`document.querySelectorAll(".courseworkCard > p").length`), 0);
        assert.equal(await page.eval(`document.querySelectorAll(".termArchive").length`), 0);

        // Project and learning cards keep their descriptions.
        await page.goto("/projects");
        assert.ok((await page.eval(`document.querySelectorAll(".showcaseSummary").length`)) >= 3);
        await page.goto("/learning");
        assert.ok((await page.eval(`document.querySelectorAll(".learningProvider, .learningCard > p").length`)) >= 2);
    });

    for (const width of [1024, 1440]) {
        test(`the side-by-side columns line up at ${width}px`, async () => {
            await page.desktop(width, 900);

            await page.goto("/coursework");
            const tops = await page.eval(`(() => {
                const cards = [...document.querySelectorAll(".courseworkCard")];
                return {
                    cards: cards.map((c) => Math.round(c.getBoundingClientRect().top)),
                    firstCourse: cards.map((c) => Math.round(c.querySelector(".coursePill").getBoundingClientRect().top)),
                    firstGroup: cards.map((c) => Math.round(c.querySelector(".courseGroup").getBoundingClientRect().top)),
                    titleLines: cards.map((c) => Math.round(c.querySelector("h2").getBoundingClientRect().height)),
                };
            })()`);
            assert.equal(new Set(tops.cards).size, 1, "cards start together");
            assert.equal(new Set(tops.firstGroup).size, 1, `first groups start together: ${tops.firstGroup}`);
            assert.equal(new Set(tops.firstCourse).size, 1, `first course cards start together: ${tops.firstCourse}`);
            assert.equal(new Set(tops.titleLines).size, 1, "titles take the same space");

            await page.goto("/learning");
            const learning = await page.eval(`[...document.querySelectorAll(".learningCard")].map((c) => [Math.round(c.getBoundingClientRect().top), Math.round(c.querySelector("h2").getBoundingClientRect().top)])`);
            assert.equal(new Set(learning.map((entry) => entry[0])).size, 1, "learning cards start together");
            assert.equal(new Set(learning.map((entry) => entry[1])).size, 1, "learning titles start together");

            await page.goto("/projects");
            const projects = await page.eval(`(() => {
                const cards = [...document.querySelectorAll(".showcaseGrid > .showcaseCard:not(.showcaseFlagship)")];
                return cards.map((c) => [Math.round(c.getBoundingClientRect().top), Math.round(c.querySelector("h2").getBoundingClientRect().top)]);
            })()`);
            assert.equal(new Set(projects.map((entry) => entry[0])).size, 1);
            assert.equal(new Set(projects.map((entry) => entry[1])).size, 1, `project titles start together: ${projects}`);
        });
    }

    test("Coursework shows the chosen courses, grouped by status, and hides the rest", async () => {
        await page.desktop(1280, 800);
        await page.goto("/coursework");
        const view = await page.eval(`[...document.querySelectorAll(".courseworkCard")].map((card) => ({
            area: card.querySelector("h2").textContent,
            groups: [...card.querySelectorAll(".courseGroup")].map((group) => ({
                label: group.querySelector("h3").textContent,
                courses: [...group.querySelectorAll(".coursePill strong")].map((el) => el.textContent),
            })),
        }))`);

        assert.deepEqual(view, [
            {
                area: "Computing Coursework",
                groups: [
                    { label: "Completed", courses: ["CSE 373", "CSE 123"] },
                    { label: "Planned", courses: ["INFO 370", "INFO 201", "INFO 330", "INFO 280"] },
                ],
            },
            {
                area: "Public Policy Coursework",
                groups: [
                    { label: "Completed", courses: ["PUBPOL 313"] },
                    { label: "Planned", courses: ["PUBPOL 303", "PUBPOL 402", "PUBPOL 302"] },
                ],
            },
        ]);

        const text = await page.eval(`document.querySelector("main").textContent`);
        for (const hidden of ["CSE 122", "CSE 121", "INFO 200", "PUBPOL 201", "AP GOV", "MATH", "AP STATS", "AP CALC", "CHID", "HSTAA", "BE 200"]) {
            assert.ok(!text.includes(hidden), `${hidden} is hidden`);
        }
        assert.ok(!(await page.eval(`!!document.querySelector(".courseGroup-current")`)), "no invented current course");
    });
});

describe("Learning links, links and buttons", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("the Machine Learning Specialization links go to Andrew Ng's specialization and its three courses", async () => {
        await page.desktop(1280, 800);
        await page.goto("/learning");
        const hrefs = await page.eval(`(() => {
            const card = document.querySelector(".learningCard");
            return [...card.querySelectorAll("a")].map((a) => a.href);
        })()`);

        assert.deepEqual(hrefs, [
            "https://www.coursera.org/learn/machine-learning",
            "https://www.coursera.org/learn/advanced-learning-algorithms",
            "https://www.coursera.org/learn/unsupervised-learning-recommenders-reinforcement-learning",
            "https://www.coursera.org/specializations/machine-learning-introduction",
        ]);
    });

    test("course links share the site's inline link style and the button has room", async () => {
        await page.desktop(1280, 800);
        await page.goto("/");
        const reference = await page.eval(`(() => {
            const s = getComputedStyle(document.querySelector(".homeSection header a"));
            return [s.textDecorationLine, s.textDecorationThickness, s.textUnderlineOffset, s.fontWeight].join("|");
        })()`);

        await page.goto("/learning");
        const result = await page.eval(`(() => {
            const link = document.querySelector(".learningList a");
            const s = getComputedStyle(link);
            const list = document.querySelector(".learningCard .learningList").getBoundingClientRect();
            const button = document.querySelector(".learningCourseButton").getBoundingClientRect();
            return {
                style: [s.textDecorationLine, s.textDecorationThickness, s.textUnderlineOffset, s.fontWeight].join("|"),
                accent: s.textDecorationColor !== s.color,
                gap: Math.round(button.top - list.bottom),
            };
        })()`);

        assert.equal(result.style, reference);
        assert.ok(result.accent, "underline uses the accent colour");
        assert.ok(result.gap >= 32, `${result.gap}px between the list and the button`);
    });

    test("page buttons share one height, border and shape on every page", async () => {
        await page.desktop(1280, 800);
        const seen = new Set();
        let count = 0;

        for (const route of ["/projects", "/projects/ion-os", "/learning", "/projects/policy-analysis"]) {
            await page.goto(route);
            const buttons = await page.eval(`[...document.querySelectorAll(".pageButton")].map((el) => {
                const s = getComputedStyle(el);
                return [Math.round(el.getBoundingClientRect().height) >= 44, s.fontSize, s.fontWeight, s.borderTopWidth, s.borderTopLeftRadius, s.letterSpacing].join("|");
            })`);
            count += buttons.length;
            buttons.forEach((button) => seen.add(button));
        }

        assert.ok(count >= 4);
        assert.equal(seen.size, 1, [...seen].join(" / "));
    });
});
