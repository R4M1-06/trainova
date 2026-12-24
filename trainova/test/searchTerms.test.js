import assert from "node:assert/strict";
import test from "node:test";
import { localizedSearchTerms } from "../src/i18n/searchTerms.js";

test("Arabic partial exercise names map to the stored English names", () => {
  assert.deepEqual(localizedSearchTerms("exercise", "بنش"), ["Bench press"]);
  assert.ok(localizedSearchTerms("exercise", "ضغط").includes("Overhead press"));
});

test("Arabic diacritics and common letter variants do not break matching", () => {
  assert.ok(localizedSearchTerms("exercise", "ضَغْط").includes("Overhead press"));
  assert.deepEqual(localizedSearchTerms("exercise", "بِنْش"), ["Bench press"]);
});

test("blank and unmatched queries do not add alternate search terms", () => {
  assert.deepEqual(localizedSearchTerms("exercise", "   "), []);
  assert.deepEqual(localizedSearchTerms("exercise", "غير موجود"), []);
});
