// Everything in public/ is downloadable by anyone, so check what goes in it.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { PUBLIC_DIR } from "./validate-content.js";

test("public/ holds no documents", () => {
    const documents = fs
        .readdirSync(PUBLIC_DIR, { recursive: true })
        .filter((name) => /\.(pdf|docx?|pages|rtf|odt)$/i.test(name));

    assert.deepEqual(documents, [], "publishing a document needs the owner's approval");
});

test("the site icon and profile photo carry no embedded metadata", () => {
    const read = (file) => fs.readFileSync(path.join(PUBLIC_DIR, file));

    for (const chunk of ["eXIf", "iTXt", "tEXt", "zTXt"]) {
        assert.equal(read("favicon.png").includes(chunk), false, `favicon.png has a ${chunk} chunk`);
    }
    for (const block of ["Exif\0\0", "ns.adobe.com/xap", "Photoshop 3.0"]) {
        assert.equal(read("about/arwaad-profile.jpg").includes(block), false, `profile photo has ${block}`);
    }
});
