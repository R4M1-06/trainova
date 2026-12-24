import User from "../models/User.js";
import Workout from "../models/Workout.js";
import { seedWorkouts } from "../../scripts/seedWorkouts.js";
import { estimateOneRepMax } from "./workoutStats.js";

const STARTER_WORKOUTS_VERSION = 1;

export async function ensureStarterWorkouts(userId, models = {}) {
  const UserModel = models.UserModel ?? User;
  const WorkoutModel = models.WorkoutModel ?? Workout;
  const claim = await UserModel.updateOne(
    {
      _id: userId,
      username: { $ne: "demo" },
      $or: [
        { starterWorkoutsVersion: { $exists: false } },
        { starterWorkoutsVersion: { $lt: STARTER_WORKOUTS_VERSION } },
      ],
    },
    { $set: { starterWorkoutsVersion: STARTER_WORKOUTS_VERSION } }
  );
  if (!claim.modifiedCount) return;

  try {
    await WorkoutModel.bulkWrite(
      seedWorkouts.map((workout, index) => {
        const starterWorkoutKey = `v${STARTER_WORKOUTS_VERSION}-${index}`;
        return {
          updateOne: {
            filter: { owner: userId, starterWorkoutKey },
            update: {
              $setOnInsert: {
                ...workout,
                e1rm: estimateOneRepMax(workout.weight, workout.sets),
                owner: userId,
                starterWorkoutKey,
              },
            },
            upsert: true,
          },
        };
      })
    );
  } catch (error) {
    await UserModel.updateOne(
      { _id: userId, starterWorkoutsVersion: STARTER_WORKOUTS_VERSION },
      { $set: { starterWorkoutsVersion: 0 } }
    );
    throw error;
  }
}
