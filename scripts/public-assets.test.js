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
