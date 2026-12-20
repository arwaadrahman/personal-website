import assert from "node:assert/strict";
import { test } from "node:test";

import { CADENCE, dueIn } from "./review.js";

const at = (text) => new Date(`${text}T12:00:00Z`);

test("rotation is due weekly and favorites monthly", () => {
    assert.deepEqual(CADENCE, { rotation: 7, favorites: 31 });

    const state = { rotation: "2026-12-01T12:00:00Z", favorites: "2026-12-01T12:00:00Z" };
    assert.deepEqual(dueIn(state, at("2026-12-05")), { rotation: 3, favorites: 27 });
    assert.deepEqual(dueIn(state, at("2026-12-08")), { rotation: 0, favorites: 24 });
    assert.deepEqual(dueIn(state, at("2027-01-05")).favorites <= 0, true);
});

test("a section never reviewed is due now", () => {
    assert.deepEqual(dueIn({}, at("2026-12-05")), { rotation: 0, favorites: 0 });
});
