import assert from "node:assert/strict";
import test from "node:test";
import { exampleWorkouts, getExampleWorkoutsPage } from "../src/data/exampleWorkouts.js";

test("guest examples contain 16 workouts owned by @example", () => {
  assert.equal(exampleWorkouts.length, 16);
  assert.ok(exampleWorkouts.every((workout) => workout.owner.username === "example"));
});

test("guest examples support filters, sorting, and pagination", () => {
  const page = getExampleWorkoutsPage({
    page: 2,
    pageSize: 2,
    muscle: "Arms",
    sort: "date-asc",
  });

  assert.equal(page.total, 5);
  assert.equal(page.items.length, 2);
  assert.equal(page.hasMore, true);
  assert.ok(page.items.every((workout) => workout.muscle === "Arms"));
  assert.ok(page.items[0].date < page.items[1].date);
});
