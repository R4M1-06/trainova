import assert from "node:assert/strict";
import test from "node:test";
import { seedWorkouts } from "../scripts/seedWorkouts.js";
import { estimateOneRepMax } from "../src/utils/workoutStats.js";
import { ensureStarterWorkouts } from "../src/utils/ensureStarterWorkouts.js";

function fakeModels(username = "rami", failFirstWrite = false) {
  const state = { version: 0, workouts: new Map(), failFirstWrite };
  const userId = "user-1";
  const UserModel = {
    async updateOne(filter, update) {
      if (filter._id !== userId || (filter.username?.$ne && filter.username.$ne === username)) {
        return { modifiedCount: 0 };
      }
      if (filter.starterWorkoutsVersion !== undefined && state.version !== filter.starterWorkoutsVersion) {
        return { modifiedCount: 0 };
      }
      if (filter.$or && state.version !== 0) return { modifiedCount: 0 };
      state.version = update.$set.starterWorkoutsVersion;
      return { modifiedCount: 1 };
    },
  };
  const WorkoutModel = {
    async bulkWrite(operations) {
      for (const [index, operation] of operations.entries()) {
        const workout = operation.updateOne.update.$setOnInsert;
        state.workouts.set(workout.starterWorkoutKey, workout);
        if (state.failFirstWrite && index === 6) {
          state.failFirstWrite = false;
          throw new Error("temporary write failure");
        }
      }
    },
  };
  return { state, models: { UserModel, WorkoutModel }, userId };
}

test("starter workouts are copied once with the signed-in user as owner", async () => {
  const { state, models, userId } = fakeModels();
  await ensureStarterWorkouts(userId, models);
  await ensureStarterWorkouts(userId, models);

  assert.equal(state.workouts.size, seedWorkouts.length);
  assert.equal(state.version, 1);
  for (const [index, workout] of [...state.workouts.values()].entries()) {
    assert.equal(workout.owner, userId);
    assert.equal(workout.starterWorkoutKey, `v1-${index}`);
    assert.equal(workout.e1rm, estimateOneRepMax(workout.weight, workout.sets));
  }
});

test("a failed partial copy can be retried without duplicate samples", async () => {
  const { state, models, userId } = fakeModels("rami", true);

  await assert.rejects(ensureStarterWorkouts(userId, models), /temporary write failure/);
  await ensureStarterWorkouts(userId, models);

  assert.equal(state.workouts.size, seedWorkouts.length);
  assert.equal(state.version, 1);
});

test("the public demo account keeps its original sample workouts", async () => {
  const { state, models, userId } = fakeModels("demo");

  await ensureStarterWorkouts(userId, models);

  assert.equal(state.workouts.size, 0);
  assert.equal(state.version, 0);
});
