// The 15 sample workouts that Milestone 1 kept in the React app (trainova/src/data/mockWorkouts.js).
// They now live in MongoDB; run "npm run seed" to load them, owned by a "demo" user.
// e1rm is not listed: the Workout model calculates it.
export const seedWorkouts = [
  { date: "2026-10-05", exercise: "Bench press", muscle: "Chest", weight: 60, sets: [8, 8, 7], status: "progress" },
  { date: "2026-10-06", exercise: "Squat", muscle: "Legs", weight: 80, sets: [8, 8, 8], status: "progress" },
  { date: "2026-10-07", exercise: "Deadlift", muscle: "Back", weight: 100, sets: [5, 5, 5], status: "progress" },
  { date: "2026-10-08", exercise: "Overhead press", muscle: "Shoulders", weight: 40, sets: [8, 7, 6], status: "progress" },
  { date: "2026-10-12", exercise: "Bench press", muscle: "Chest", weight: 62.5, sets: [8, 8, 8], status: "progress" },
  { date: "2026-10-13", exercise: "Squat", muscle: "Legs", weight: 80, sets: [10, 10, 9], status: "progress" },
  { date: "2026-10-14", exercise: "Barbell row", muscle: "Back", weight: 60, sets: [10, 9, 8], status: "progress" },
  { date: "2026-10-19", exercise: "Bench press", muscle: "Chest", weight: 65, sets: [8, 7, 7], status: "progress" },
  { date: "2026-10-20", exercise: "Squat", muscle: "Legs", weight: 85, sets: [8, 7, 6], status: "progress" },
  { date: "2026-10-21", exercise: "Deadlift", muscle: "Back", weight: 105, sets: [5, 5, 4], status: "progress" },
  { date: "2026-10-26", exercise: "Bench press", muscle: "Chest", weight: 65, sets: [8, 7, 7], status: "plateau" },
  { date: "2026-10-27", exercise: "Dumbbell curl", muscle: "Arms", weight: 14, sets: [12, 10, 10], status: "progress" },
  { date: "2026-11-02", exercise: "Bench press", muscle: "Chest", weight: 65, sets: [7, 7, 6], status: "plateau" },
  { date: "2026-11-03", exercise: "Squat", muscle: "Legs", weight: 85, sets: [8, 7, 7], status: "plateau" },
  { date: "2026-11-05", exercise: "Deadlift", muscle: "Back", weight: 95, sets: [6, 6, 6], status: "deload" },
];
