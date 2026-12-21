// What the Coursework page shows: only the courses the owner chose, grouped by
// status. Hidden courses stay in the data so they can be brought back.

import assert from "node:assert/strict";
import { test } from "node:test";

import { courseworkCategories } from "../src/content/coursework.js";
import { academics } from "../src/content/index.js";

const all = courseworkCategories.flatMap((category) => category.courses);
const shown = academics.flatMap((category) => category.courses.map((course) => course.code));
const hiddenCodes = ["CSE 122", "INFO 200", "CSE 121", "PUBPOL 201", "AP GOV", "MATH 208", "MATH 126", "AP STATS", "AP CALC BC", "CHID 320", "HSTAA 231", "BE 200"];

test("only the chosen completed courses and the planned ones are shown", () => {
    assert.deepEqual(
        academics.map((category) => [category.slug, category.courses.map((course) => course.code).sort()]),
        [
            ["computing", ["CSE 123", "CSE 373", "INFO 201", "INFO 280", "INFO 330", "INFO 370"]],
            ["public-policy", ["PUBPOL 302", "PUBPOL 303", "PUBPOL 313", "PUBPOL 402"]],
        ]
    );
});

test("hidden courses are flagged, not deleted, and never shown", () => {
    for (const code of hiddenCodes) {
        const course = all.find((entry) => entry.code === code);
        assert.ok(course, `${code} is still in the data`);
        assert.equal(course.hidden, true, `${code} is hidden`);
        assert.ok(!shown.includes(code), `${code} is not shown`);
    }
    // Everything shown is either a chosen course or a planned one.
    for (const code of shown) assert.ok(!all.find((entry) => entry.code === code).hidden, code);
});

test("a category with no visible course is not shown", () => {
    assert.deepEqual(academics.map((category) => category.slug), ["computing", "public-policy"]);
});

test("courses are grouped by status, in the order Current, Completed, Planned", () => {
    for (const category of academics) {
        const labels = category.groups.map((group) => group.label);
        assert.deepEqual(labels, ["Completed", "Planned"].filter((label) => labels.includes(label)));
        for (const group of category.groups) {
            assert.ok(group.courses.length > 0, "no empty group");
            for (const course of group.courses) {
                const expected = { Completed: ["completed", "term-concluded"], Planned: ["planned"], Current: ["in-progress"] }[group.label];
                assert.ok(expected.includes(course.statusType), `${course.code} in ${group.label}`);
            }
        }
    }
});

test("no course is invented as current: none is recorded in progress", () => {
    assert.deepEqual(all.filter((course) => course.statusType === "in-progress"), []);
});

test("planned courses name their quarter, and courses are listed by priority", () => {
    for (const course of all.filter((entry) => entry.statusType === "planned")) assert.ok(course.term, course.code);
    for (const category of academics) {
        const order = category.courses.map((course) => course.priority);
        assert.deepEqual(order, [...order].sort((a, b) => a - b));
    }
    assert.equal(academics[0].courses[0].code, "CSE 373");
});
