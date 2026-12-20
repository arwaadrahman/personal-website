// The In rotation section against a stand-in for the server function, with
// synthetic artists only.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import { startSite } from "./harness.js";

const artist = (letter, name) => ({
    name,
    url: `https://open.spotify.com/artist/${letter.repeat(22)}`,
    image: `https://i.scdn.co/image/${letter}`,
});

describe("Spotify section", () => {
    let site;
    let page;

    const show = async (reply) => {
        site.api.reply = reply;
        await page.goto("/about");
        await page.until(`document.querySelector("#top-artists")?.dataset.state !== "loading"`);

        return page.eval(`(() => {
            const el = document.querySelector("#top-artists");
            return {
                state: el.dataset.state,
                text: el.textContent,
                names: [...el.querySelectorAll("li strong")].map((n) => n.textContent),
                links: [...el.querySelectorAll("li a")].map((a) => [a.getAttribute("href"), a.rel, a.textContent]),
                logos: [...el.querySelectorAll(".spotifyAttribution img")]
                    .filter((i) => i.offsetParent)
                    .map((i) => [i.getAttribute("src"), i.getBoundingClientRect().width]),
                markup: el.querySelectorAll("li b").length,
            };
        })()`);
    };

    before(async () => {
        site = await startSite();
        page = site.page;
        // No test may reach Spotify's servers.
        await page.send("Network.enable");
        await page.send("Network.setBlockedURLs", { urls: ["*scdn.co*", "*spotify.com*"] });
    });
    after(() => site?.close());

    test("lists artists in order with links and attribution", async () => {
        await page.emulate({ "prefers-color-scheme": "light" });
        const view = await show({
            state: "ready",
            fetchedAt: "2026-03-04T12:00:00Z",
            artists: [artist("a", "Synthetic One"), artist("b", "<b>Markup</b>"), { name: "Bad", url: "javascript:alert(1)" }],
        });

        assert.equal(view.state, "ready");
        assert.deepEqual(view.names, ["Synthetic One", "<b>Markup</b>"]);
        assert.equal(view.markup, 0);
        assert.deepEqual(view.links[0], [artist("a").url, "noreferrer", "Synthetic OneOpen Spotify"]);
        assert.deepEqual(view.logos, [["/spotify/logo-black.svg", 88]]);
        assert.match(view.text, /last four weeks.*Refreshed Mar 4, 2026/);
        assert.doesNotMatch(view.text, /all.time|favou?rite/i);
    });

    for (const [state, reply, note] of [
        ["empty", { state: "empty", artists: [] }, /No listening to show/],
        ["unconfigured", { state: "unconfigured", artists: [] }, /Not connected yet/],
        ["unavailable", { state: "unavailable", artists: [] }, /Not available right now/],
        ["unavailable", { nonsense: true }, /Not available right now/],
        ["unavailable", undefined, /Not available right now/],
    ]) {
        test(`shows the ${state} state for ${JSON.stringify(reply) ?? "a missing function"}`, async () => {
            const view = await show(reply);

            assert.equal(view.state, state);
            assert.match(view.text, note);
            assert.deepEqual([view.names, view.logos], [[], []]);
        });
    }
});
