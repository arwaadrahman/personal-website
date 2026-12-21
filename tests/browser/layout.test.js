import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { startSite } from "./harness.js";

const WIDTHS = [320, 360, 390, 768, 900, 901, 960, 1024, 1080, 1081, 1280, 1440, 1920];
const PAGES = ["/", "/about", "/projects", "/projects/ion-os", "/coursework", "/learning"];

describe("shared layout", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("the header, homepage and sections share the same outer edges and never overflow", async () => {
        for (const width of WIDTHS) {
            await page.desktop(width, 800);

            for (const path of PAGES) {
                await page.goto(path);
                const result = await page.eval(`(() => {
                    const edge = (selector) => {
                        const el = document.querySelector(selector);
                        if (!el) return null;
                        const box = el.getBoundingClientRect();
                        return [Math.round(box.left), Math.round(box.right)];
                    };
                    const doc = document.documentElement;
                    const header = document.querySelector(".header").getBoundingClientRect();
                    const spill = [...document.querySelector(".header").children].filter((child) => {
                        const box = child.getBoundingClientRect();
                        return box.width > 0 && (box.right > header.right + 1 || box.left < header.left - 1);
                    }).map((child) => child.className);
                    return {
                        overflow: doc.scrollWidth - doc.clientWidth,
                        header: edge(".header"),
                        main: edge(".homeTiles") ?? edge(".pagePanel") ?? edge(".projectFrame"),
                        more: edge(".homeMore"),
                        spill,
                    };
                })()`);

                const where = `${path} at ${width}px`;
                assert.equal(result.overflow, 0, `${where}: horizontal overflow`);
                assert.deepEqual(result.spill, [], `${where}: header content spills`);
                assert.deepEqual(result.header, result.main, `${where}: header and content edges`);
                if (result.more) assert.deepEqual(result.more, result.main, `${where}: sections edges`);
            }
        }
    });

    test("the badges never overlap or clip and keep their text", async () => {
        for (const width of [320, 360, 390, 768, 1024, 1440]) {
            await page.desktop(width, 800);
            await page.goto("/");
            const result = await page.eval(`(() => {
                const flagship = document.querySelector(".tileBadges .tag--accent");
                const status = document.querySelector(".tileBadges .tag--progress, .tileBadges .tag--planned, .tileBadges .tag--neutral");
                const tile = document.querySelector(".highlightTile").getBoundingClientRect();
                const a = flagship.getBoundingClientRect();
                const b = status.getBoundingClientRect();
                const apart = a.right <= b.left + 0.5 || b.right <= a.left + 0.5 ||
                    a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5;
                const inside = [a, b].every((box) => box.left >= tile.left && box.right <= tile.right);
                const unclipped = [flagship, status].every((el) => el.scrollWidth <= el.clientWidth + 1);
                return { apart, inside, unclipped, flagship: flagship.textContent, status: status.textContent,
                    dot: status.querySelector(".tagDot")?.getAttribute("aria-hidden") };
            })()`);

            assert.ok(result.apart, `badges overlap at ${width}px`);
            assert.ok(result.inside, `badge outside the tile at ${width}px`);
            assert.ok(result.unclipped, `badge text clipped at ${width}px`);
            assert.equal(result.flagship, "Flagship");
            assert.match(result.status, /\S/);
            assert.equal(result.dot, "true");
        }
    });

    test("the mobile menu button is a three-line icon with an accessible name", async () => {
        await page.desktop(390, 844);
        await page.goto("/");
        const button = await page.eval(`(() => {
            const el = document.querySelector(".mobileMenuButton");
            return { lines: el.querySelectorAll(".hamburger > span").length, text: el.textContent.trim(),
                label: el.getAttribute("aria-label"), controls: el.getAttribute("aria-controls") };
        })()`);

        assert.deepEqual(button, {
            lines: 3,
            text: "",
            label: "Open navigation menu",
            controls: "main-navigation",
        });
    });

    test("navigation has no outline of its own and marks the current page", async () => {
        await page.desktop(1280, 800);
        await page.goto("/coursework");
        const result = await page.eval(`(() => {
            const width = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).borderTopWidth);
            return {
                header: width(".header"),
                link: width(".mainNav a"),
                current: document.querySelector('.mainNav a[href="/coursework"]').getAttribute("aria-current"),
            };
        })()`);

        assert.deepEqual(result, { header: 0, link: 0, current: "page" });
    });
});

describe("design tokens", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    const styles = (selector, props) =>
        page.eval(`(() => {
            const el = document.querySelector(${JSON.stringify(selector)});
            if (!el) return null;
            const style = getComputedStyle(el);
            return ${JSON.stringify(props)}.map((prop) => style[prop]);
        })()`);

    test("page panels and cards share one inset and one radius at every width", async () => {
        for (const width of [390, 768, 960, 1440]) {
            await page.desktop(width, 800);
            const seen = new Set();

            for (const [path, selectors] of [
                ["/coursework", [".courseworkHero", ".courseworkCard"]],
                ["/learning", [".pagePanel", ".learningCard"]],
                ["/projects", [".pagePanel", ".showcaseCard"]],
                ["/", [".homeSection", ".aboutTile"]],
            ]) {
                await page.goto(path);

                for (const selector of selectors) {
                    const [left, right, radius] = await styles(selector, [
                        "paddingLeft",
                        "paddingRight",
                        "borderTopLeftRadius",
                    ]);
                    assert.equal(left, right, `${path} ${selector} at ${width}px: symmetric padding`);
                    assert.equal(radius, "16px", `${path} ${selector} at ${width}px: major radius`);
                    if (!selector.includes("aboutTile")) seen.add(left);
                }
            }

            assert.equal(seen.size, 1, `one inset at ${width}px, got ${[...seen]}`);
        }
    });

    test("badges share one radius and an outline", async () => {
        await page.desktop(1280, 800);
        await page.goto("/");

        for (const selector of [".aboutBadge", ".tileBadges .tag--accent", ".tileBadges .tag:last-child"]) {
            const [radius, width, style] = await styles(selector, [
                "borderTopLeftRadius",
                "borderTopWidth",
                "borderTopStyle",
            ]);
            assert.deepEqual([radius, width, style], ["8px", "2px", "solid"], selector);
        }
    });
});

describe("homepage and About refinement", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("the header never covers the first content and nav labels share one baseline", async () => {
        for (const width of [850, 900, 901, 960, 1024, 1080, 1081, 1150, 1440]) {
            await page.desktop(width, 800);
            await page.goto("/");
            const result = await page.eval(`(() => {
                const header = document.querySelector(".header").getBoundingClientRect();
                const first = document.querySelector(".homeTiles").getBoundingClientRect();
                const centres = [...document.querySelectorAll(".mainNav > a, .navDropdown > button")]
                    .filter((el) => el.getBoundingClientRect().width > 0)
                    .map((el) => {
                        const range = document.createRange();
                        range.selectNodeContents(el.firstChild.nodeType === 3 ? el.firstChild : el);
                        const box = range.getBoundingClientRect();
                        return Math.round((box.top + box.bottom) / 2);
                    });
                const heights = [...document.querySelectorAll(".mainNav > a, .navDropdown > button")]
                    .filter((el) => el.getBoundingClientRect().width > 0)
                    .map((el) => Math.round(el.getBoundingClientRect().height));
                return { gap: first.top - header.bottom, spread: Math.max(...centres) - Math.min(...centres), heights };
            })()`);

            assert.ok(result.gap >= 0, `header overlaps the first tile at ${width}px (gap ${result.gap})`);
            if (width > 900) {
                assert.ok(result.spread <= 1, `nav labels are ${result.spread}px apart vertically at ${width}px`);
                assert.equal(new Set(result.heights).size, 1, `nav control heights differ at ${width}px`);
            }
        }
    });

    test("the header has a backing so scrolled content stays out of the way", async () => {
        await page.desktop(1024, 800);
        await page.goto("/");
        const backing = await page.eval(`(() => {
            const style = getComputedStyle(document.querySelector(".header"), "::before");
            return { image: style.backgroundImage !== "none", blur: style.backdropFilter };
        })()`);

        assert.ok(backing.image);
        assert.match(backing.blur, /blur/);
    });

    test("stacked hero tiles are compact, unclipped and sized by their content", async () => {
        for (const width of [850, 901, 960, 1024, 1080]) {
            await page.desktop(width, 800);
            await page.goto("/");
            const tiles = await page.eval(`(() => {
                const about = document.querySelector(".aboutTile").getBoundingClientRect();
                const flagship = document.querySelector(".highlightTile").getBoundingClientRect();
                const clipped = [...document.querySelectorAll(".aboutTile h1, .aboutTile .rotationPanel, .highlightTile h2")]
                    .some((el) => {
                        const tile = el.closest(".homeTile").getBoundingClientRect();
                        const box = el.getBoundingClientRect();
                        return box.height > 0 && (box.bottom > tile.bottom + 0.5 || box.top < tile.top - 0.5);
                    });
                return { about: Math.round(about.height), flagship: Math.round(flagship.height), clipped };
            })()`);

            assert.ok(tiles.about <= 340, `About tile is ${tiles.about}px at ${width}px`);
            assert.ok(tiles.flagship <= 260, `Ion OS tile is ${tiles.flagship}px at ${width}px`);
            assert.equal(tiles.clipped, false, `hero content clipped at ${width}px`);
        }
    });

    test("a mouse click inside the About tile does not leave its hover content open", async () => {
        await page.desktop(1440, 800);
        await page.goto("/");
        assert.equal(await page.visible(".rotationPanel"), false);

        const point = await page.eval(`(() => {
            const tile = document.querySelector(".aboutTile").getBoundingClientRect();
            return { x: tile.left + tile.width / 2, y: tile.top + tile.height / 2 };
        })()`);
        await page.move(point.x, point.y);
        await page.sleep(500);
        assert.ok(await page.visible(".rotationPanel"), "opens on hover");

        const link = await page.eval(`(() => {
            const box = document.querySelector(".rotationButton").getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        })()`);
        // Stay on the page: the link would open a new tab, which backgrounds this one.
        await page.eval(`document.querySelector(".rotationButton").addEventListener("click", (e) => e.preventDefault())`);
        await page.click(link);
        await page.move(20, 400);
        await page.sleep(600);

        assert.equal(await page.visible(".rotationPanel"), false, "closes once the pointer leaves");
    });

    test("the rotation cards sit at the tile's bottom inset and wrap without clipping", async () => {
        await page.desktop(1440, 800);
        await page.goto("/");
        const tile = await page.eval(`(() => {
            const box = document.querySelector(".aboutTile").getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        })()`);
        await page.move(tile.x, tile.y);
        await page.sleep(600);

        const result = await page.eval(`(() => {
            const tileBox = document.querySelector(".aboutTile").getBoundingClientRect();
            const grid = document.querySelector(".rotationGrid").getBoundingClientRect();
            const cards = [...document.querySelectorAll(".rotationButton")];
            return {
                inset: Math.round(tileBox.bottom - grid.bottom),
                pad: parseFloat(getComputedStyle(document.querySelector(".aboutTile")).getPropertyValue("--card-pad")) ||
                    Math.round(tileBox.bottom - grid.bottom),
                cards: cards.length,
                tallest: Math.max(...cards.map((c) => c.getBoundingClientRect().height)),
                clipped: cards.some((c) => c.scrollHeight > c.clientHeight + 1),
            };
        })()`);

        assert.equal(result.cards, 3);
        assert.ok(result.inset >= 20 && result.inset <= 30, `bottom inset ${result.inset}px`);
        assert.ok(result.tallest <= 110, `cards are ${result.tallest}px tall`);
        assert.equal(result.clipped, false);
    });

    test("In Rotation, Flagship and In Progress share every dimension, and are bigger than before", async () => {
        for (const width of [390, 768, 1280]) {
            await page.desktop(width, 800);
            await page.goto("/");
            const badges = await page.eval(`[".aboutBadge", ".tileBadges .tag--accent", ".tileBadges .tag:last-child"].map((selector) => {
                const el = document.querySelector(selector);
                const style = getComputedStyle(el);
                return [Math.round(el.getBoundingClientRect().height), style.fontSize, style.fontWeight, style.borderTopWidth,
                    style.borderTopLeftRadius, style.paddingTop, style.paddingBottom, style.lineHeight].join("|");
            })`);

            assert.equal(new Set(badges).size, 1, `badges differ at ${width}px: ${badges.join(" / ")}`);
            assert.ok(parseInt(badges[0], 10) >= 34, `tags are ${badges[0]}`);
        }
    });

    test("About: Favorites are three cards in the same style as the other About cards", async () => {
        await page.desktop(1280, 800);
        await page.goto("/about");
        const result = await page.eval(`(() => {
            const style = (el) => { const s = getComputedStyle(el); return [s.borderTopWidth, s.borderTopLeftRadius, s.paddingTop, s.backgroundColor].join("|"); };
            const cards = [...document.querySelectorAll(".favoritesCard")];
            const reference = document.querySelector(".aboutSnapshotGrid > div");
            const row = document.querySelector(".favoritesList li");
            return {
                count: cards.length,
                labels: cards.map((c) => c.querySelector("h3").textContent),
                same: cards.every((c) => style(c) === style(reference)),
                titles: [...document.querySelectorAll(".favoritesList li")].length,
                nestedBorder: [...document.querySelectorAll(".favoritesList li")].some((li) => parseFloat(getComputedStyle(li).borderLeftWidth) > 0),
                labelColour: getComputedStyle(cards[0].querySelector("h3")).color === getComputedStyle(reference.querySelector("span")).color,
                wraps: getComputedStyle(row).overflowWrap,
            };
        })()`);

        assert.deepEqual(result.labels, ["Artists", "Movies", "TV shows"]);
        assert.equal(result.count, 3);
        assert.ok(result.same, "favorites card style matches the Academic Direction card");
        assert.equal(result.titles, 9);
        assert.equal(result.nestedBorder, false);
        assert.ok(result.labelColour);
        assert.equal(result.wraps, "anywhere");
    });

    test("About: Current Rotation cards reserve no empty artwork area", async () => {
        await page.desktop(1280, 800);
        await page.goto("/about");
        const cards = await page.eval(`[...document.querySelectorAll(".aboutRotationCard")].map((card) => ({
            height: Math.round(card.getBoundingClientRect().height),
            image: card.querySelector("img") ? Math.round(card.querySelector("img").getBoundingClientRect().width) : 0,
        }))`);

        assert.equal(cards.length, 3);
        assert.ok(cards.every((card) => card.height <= 120), JSON.stringify(cards));
        assert.ok(cards.every((card) => card.image <= 80), JSON.stringify(cards));
    });
});

describe("custom cursor", () => {
    let site;
    let page;

    before(async () => {
        site = await startSite();
        page = site.page;
    });
    after(() => site?.close());

    test("is a small dot and ring that replace the arrow once the mouse moves", async () => {
        await page.desktop(1280, 800);
        await page.goto("/about");
        assert.equal(await page.eval(`document.documentElement.classList.contains("hasCustomCursor")`), false);

        await page.move(300, 400);
        await page.sleep(100);
        const result = await page.eval(`(() => {
            const dot = document.querySelector(".cursorDot").getBoundingClientRect();
            const ring = document.querySelector(".cursorRing").getBoundingClientRect();
            return {
                dot: Math.round(dot.width), ring: Math.round(ring.width),
                centre: [Math.round(ring.left + ring.width / 2), Math.round(ring.top + ring.height / 2)],
                hidden: getComputedStyle(document.body).cursor,
                live: document.documentElement.classList.contains("hasCustomCursor"),
            };
        })()`);

        assert.ok(result.dot >= 5 && result.dot <= 6, "dot is 5-6px");
        assert.ok(result.ring >= 18 && result.ring <= 24, "ring is 18-24px");
        assert.deepEqual(result.centre, [300, 400]);
        assert.equal(result.hidden, "none");
        assert.ok(result.live);
    });

    test("never replaces the native cursor for touch", async () => {
        await page.touch(1024, 768);
        await page.goto("/about");
        assert.equal(await page.eval(`document.documentElement.classList.contains("hasCustomCursor")`), false);
        assert.notEqual(await page.eval(`getComputedStyle(document.body).cursor`), "none");
        await page.desktop();
    });

    test("is visible in every desktop window width, decided by the pointer and not the viewport", async () => {
        for (const width of [480, 700, 900, 901, 1080, 1081, 1440]) {
            await page.desktop(width, 800);
            await page.goto("/about");
            await page.move(120, 300);
            await page.sleep(120);

            const result = await page.eval(`(() => {
                const ring = document.querySelector(".cursorRing");
                const dot = document.querySelector(".cursorDot");
                const visible = (el) => !!el && getComputedStyle(el).display !== "none" && el.offsetWidth > 0;
                return {
                    drawn: visible(ring) && visible(dot),
                    hidden: getComputedStyle(document.body).cursor,
                    live: document.documentElement.classList.contains("hasCustomCursor"),
                };
            })()`);

            assert.deepEqual(result, { drawn: true, hidden: "none", live: true }, `at ${width}px`);
        }
    });

    test("crossing breakpoints while resizing never leaves the page without a cursor", async () => {
        await page.desktop(1200, 800);
        await page.goto("/about");
        await page.move(100, 300);

        for (const width of [1100, 1000, 901, 900, 800, 700, 900, 1000, 1200]) {
            await page.desktop(width, 800);
            await page.move(110, 310);
            await page.sleep(80);

            const state = await page.eval(`(() => {
                const ring = document.querySelector(".cursorRing");
                const drawn = !!ring && getComputedStyle(ring).display !== "none" && ring.offsetWidth > 0;
                const arrowHidden = getComputedStyle(document.body).cursor === "none";
                return { ok: drawn || !arrowHidden };
            })()`);
            assert.ok(state.ok, `no cursor at ${width}px`);
        }
    });

    test("hover over a link or button, including its children, enlarges the ring in an accent colour", async () => {
        await page.desktop(1280, 800);
        await page.goto("/");

        const ring = () =>
            page.eval(`(() => {
                const el = document.querySelector(".cursorRing");
                const style = getComputedStyle(el);
                return { width: Math.round(el.getBoundingClientRect().width), border: style.borderTopColor,
                    hover: el.classList.contains("cursorHover") };
            })()`);

        await page.move(20, 400);
        await page.sleep(250);
        const rest = await ring();
        assert.equal(rest.hover, false);

        // The label inside the Flagship tile link is a nested child of an <a>.
        const point = await page.eval(`(() => {
            const el = document.querySelector(".highlightTile h2");
            const box = el.getBoundingClientRect();
            return { x: box.left + 10, y: box.top + box.height / 2, inLink: !!el.closest("a") };
        })()`);
        assert.ok(point.inLink);
        await page.move(point.x, point.y);
        await page.sleep(300);
        const hover = await ring();

        assert.equal(hover.hover, true);
        assert.ok(hover.width >= 40, `ring is ${hover.width}px`);
        assert.ok(hover.width > rest.width * 1.7);
        assert.notEqual(hover.border, rest.border);

        await page.move(20, 400);
        await page.sleep(300);
        assert.equal((await ring()).hover, false);
    });

    test("gives the native cursor back if the replacement cannot be drawn", async () => {
        await page.desktop(1280, 800);
        await page.goto("/about");
        await page.eval(`(() => {
            const style = document.createElement("style");
            style.textContent = ".cursorRing, .cursorDot { display: none !important; }";
            document.head.append(style);
        })()`);
        await page.move(200, 300);
        await page.sleep(300);

        assert.equal(await page.eval(`document.documentElement.classList.contains("hasCustomCursor")`), false);
        assert.notEqual(await page.eval(`getComputedStyle(document.body).cursor`), "none");
    });

    test("keeps the native cursor over text fields", async () => {
        await page.desktop(1280, 800);
        await page.goto("/about");
        await page.eval(`(() => {
            const input = document.createElement("input");
            input.id = "probe";
            input.style.cssText = "position:fixed;left:300px;top:300px;width:200px;height:40px;z-index:1000";
            document.body.append(input);
        })()`);
        await page.move(350, 320);
        await page.sleep(150);

        assert.ok(await page.eval(`document.documentElement.classList.contains("cursorNative")`));
        assert.equal(await page.eval(`getComputedStyle(document.getElementById("probe")).cursor`), "text");
    });
});
