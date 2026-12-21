// vercel.json sends app routes to the single-page app, and nothing else. A path
// with a file extension that does not exist (a removed PDF or image) must get a
// real 404, not the homepage with a 200 status.

import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const config = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const [rewrite] = config.rewrites;
// Vercel matches `source` against the whole path; this is the same pattern as a regular expression.
const matches = (path) => new RegExp(`^${rewrite.source}$`).test(path);

test("there is one rewrite, to the app shell", () => {
    assert.equal(config.rewrites.length, 1);
    assert.equal(rewrite.destination, "/index.html");
});

test("app routes, including deep links, still reach the app", () => {
    for (const path of ["/", "/about", "/coursework", "/learning", "/projects", "/projects/ion-os", "/projects/personal-website"]) {
        assert.ok(matches(path), `${path} should be rewritten to the app`);
    }
});

test("paths that name a file are not rewritten, so a missing file is a 404", () => {
    for (const path of ["/Arwaad_Rahman_Resume.pdf", "/current-rotation/the-bear.jpg", "/assets/index-abc.js", "/sitemap.xml", "/robots.txt"]) {
        assert.ok(!matches(path), `${path} should not be rewritten`);
    }
});
