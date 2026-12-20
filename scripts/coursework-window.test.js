// Planned coursework rolls forward with the date; completion never does.

import assert from "node:assert/strict";
import { test } from "node:test";

import { courseworkCategories } from "../src/content/coursework.js";
import { upcomingTerms, visibleCourses } from "../src/content/terms.js";

const all = courseworkCategories.flatMap((category) => category.courses);
const planned = (date) =>
    visibleCourses(all, date).filter((course) => course.statusType === "planned").map((course) => course.code).sort();
const day = (text) => new Date(`${text}T12:00:00`);

test("the window is the next two quarters that have not ended", () => {
    assert.deepEqual(upcomingTerms(day("2026-12-19")), ["winter-2027", "spring-2027"]);
    assert.deepEqual(upcomingTerms(day("2027-03-19")), ["winter-2027", "spring-2027"]);
    assert.deepEqual(upcomingTerms(day("2027-03-20")), ["spring-2027", "autumn-2027"]);
});

test("planned courses leave the window without becoming completed", () => {
    assert.deepEqual(planned(day("2026-12-19")), ["INFO 201", "INFO 280", "INFO 330", "INFO 370", "PUBPOL 302", "PUBPOL 303", "PUBPOL 402"]);
    assert.deepEqual(planned(day("2027-03-20")), ["INFO 280", "INFO 330", "INFO 370", "PUBPOL 302"]);
    assert.deepEqual(planned(day("2027-06-12")), []);

    const later = visibleCourses(all, day("2030-01-01"));
    assert.deepEqual(later.map((c) => c.code).sort(), all.filter((c) => c.statusType !== "planned").map((c) => c.code).sort());
});

test("courses are listed by priority, data structures first", () => {
    const [computing] = courseworkCategories;
    assert.equal(visibleCourses(computing.courses, day("2026-12-19"))[0].code, "CSE 373");
});
