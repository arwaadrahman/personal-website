// Coursework shows what is done or concluded, never future courses or quarters.

import assert from "node:assert/strict";
import { test } from "node:test";

import { courseworkCategories } from "../src/content/coursework.js";
import { academics } from "../src/content/index.js";
import { TERMS } from "../src/content/statuses.js";

const courses = courseworkCategories.flatMap((category) => category.courses);

test("no future course or quarter is published", () => {
    assert.deepEqual(courses.filter((course) => !["completed", "in-progress", "term-concluded"].includes(course.statusType)), []);
    assert.deepEqual(Object.keys(TERMS), ["autumn-2026"]);
    assert.doesNotMatch(JSON.stringify(courseworkCategories), /winter-2027|spring-2027|Winter 2027|Spring 2027/);
});

test("planned interests are general: no course codes, no quarters", () => {
    for (const { plannedInterests } of courseworkCategories) {
        if (plannedInterests) assert.doesNotMatch(plannedInterests, /\b[A-Z]{2,7} ?\d{3}\b|20\d\d|winter|spring|autumn|summer/i);
    }
});

test("courses are listed by priority, data structures first", () => {
    assert.equal(academics[0].courses[0].code, "CSE 373");
    for (const category of academics) {
        const order = category.courses.map((course) => course.priority);
        assert.deepEqual(order, [...order].sort((a, b) => a - b));
    }
});
