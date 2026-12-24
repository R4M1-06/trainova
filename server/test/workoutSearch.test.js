import assert from "node:assert/strict";
import test from "node:test";
import { workoutSearchTerms } from "../src/utils/workoutSearch.js";

test("workout search accepts multiple localized alternatives", () => {
  assert.deepEqual(workoutSearchTerms("بنش", ["Bench press", "Incline press"]), [
    "بنش",
    "Bench press",
    "Incline press",
  ]);
});

test("workout search ignores invalid, blank, and duplicate alternatives", () => {
  assert.deepEqual(workoutSearchTerms("  Bench press  ", ["Bench press", "", null, 3]), ["Bench press"]);
});

test("each search term is limited to 80 characters", () => {
  assert.deepEqual(workoutSearchTerms("x".repeat(90), ["y".repeat(90)]), ["x".repeat(80), "y".repeat(80)]);
});
