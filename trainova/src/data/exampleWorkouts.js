const exampleOwner = { id: "example", username: "example" };

function exampleWorkout(id, exercise, date, muscle, weight, sets, e1rm, status) {
  return { id, exercise, date, muscle, weight, sets, e1rm, status, owner: exampleOwner };
}

export const exampleWorkouts = [
  exampleWorkout("example-01", "Bench press", "2026-12-24", "Chest", 80, [8, 8, 7], 101.3, "progress"),
  exampleWorkout("example-02", "Squat", "2026-12-23", "Legs", 110, [8, 8, 6], 139.3, "progress"),
  exampleWorkout("example-03", "Deadlift", "2026-12-22", "Back", 140, [5, 5, 4], 163.3, "plateau"),
  exampleWorkout("example-04", "Overhead press", "2026-12-21", "Shoulders", 45, [8, 8, 7], 57, "progress"),
  exampleWorkout("example-05", "Barbell row", "2026-12-20", "Back", 70, [10, 9, 8], 93.3, "progress"),
  exampleWorkout("example-06", "Dumbbell curl", "2026-12-19", "Arms", 16, [12, 10, 10], 22.4, "plateau"),
  exampleWorkout("example-07", "Incline dumbbell press", "2026-12-18", "Chest", 28, [10, 9, 8], 37.3, "progress"),
  exampleWorkout("example-08", "Chest fly", "2026-12-17", "Chest", 18, [12, 12, 10], 25.2, "plateau"),
  exampleWorkout("example-09", "Lat pulldown", "2026-12-16", "Back", 65, [10, 10, 8], 86.7, "progress"),
  exampleWorkout("example-10", "T bar row", "2026-12-15", "Back", 50, [10, 9, 8], 66.7, "plateau"),
  exampleWorkout("example-11", "Back delts face pulls", "2026-12-14", "Shoulders", 25, [15, 12, 12], 37.5, "progress"),
  exampleWorkout("example-12", "Close grip bar curls", "2026-12-13", "Arms", 25, [10, 9, 8], 33.3, "deload"),
  exampleWorkout("example-13", "Preacher curls", "2026-12-12", "Arms", 20, [10, 10, 8], 26.7, "progress"),
  exampleWorkout("example-14", "Hammer curls", "2026-12-11", "Arms", 18, [12, 10, 8], 25.2, "plateau"),
  exampleWorkout("example-15", "Rope pull down", "2026-12-10", "Arms", 30, [12, 10, 10], 42, "progress"),
  exampleWorkout("example-16", "Calf raise", "2026-12-09", "Legs", 60, [15, 12, 12], 90, "deload"),
];

const sorters = {
  "date-desc": (a, b) => b.date.localeCompare(a.date),
  "date-asc": (a, b) => a.date.localeCompare(b.date),
  "weight-desc": (a, b) => b.weight - a.weight,
  "weight-asc": (a, b) => a.weight - b.weight,
  "e1rm-desc": (a, b) => b.e1rm - a.e1rm,
  "e1rm-asc": (a, b) => a.e1rm - b.e1rm,
};

export function getExampleWorkoutsPage({
  page = 1,
  pageSize = 24,
  q = "",
  qAlt = [],
  muscle = "all",
  status = "all",
  sort = "date-desc",
} = {}) {
  const terms = [q, ...qAlt].map((term) => String(term).trim().toLocaleLowerCase()).filter(Boolean);
  const filtered = exampleWorkouts.filter((workout) => {
    if (muscle !== "all" && workout.muscle !== muscle) return false;
    if (status !== "all" && workout.status !== status) return false;
    if (!terms.length) return true;
    const searchable = `${workout.exercise} ${workout.muscle} ${workout.status}`.toLocaleLowerCase();
    return terms.some((term) => searchable.includes(term));
  });
  const items = [...filtered].sort(sorters[sort] || sorters["date-desc"]);
  const currentPage = Math.max(1, Math.floor(Number(page) || 1));
  const currentPageSize = Math.max(1, Math.floor(Number(pageSize) || 24));
  const start = (currentPage - 1) * currentPageSize;

  return {
    items: items.slice(start, start + currentPageSize),
    page: currentPage,
    pageSize: currentPageSize,
    total: items.length,
    hasMore: start + currentPageSize < items.length,
  };
}
