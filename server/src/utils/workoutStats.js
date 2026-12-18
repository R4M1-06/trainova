// Estimated one-rep max (Epley formula) from the best set: weight * (1 + reps / 30), one decimal.
export function estimateOneRepMax(weight, sets) {
  const bestReps = Math.max(0, ...sets);
  return Number((weight * (1 + bestReps / 30)).toFixed(1));
}

// Used when the client sends status "auto": compare with the owner's latest earlier session of the
// same exercise (case-insensitive).
//   first time -> progress, higher est. 1RM -> progress, weight dropped 5% or more -> deload, otherwise plateau.
export async function deriveStatus(Workout, workout) {
  const previous = await Workout.findOne({
    _id: { $ne: workout._id },
    owner: workout.owner,
    exercise: workout.exercise,
    date: { $lte: workout.date },
  })
    .collation({ locale: "en", strength: 2 }) // strength 2 = ignore upper/lower case
    .sort({ date: -1, createdAt: -1 });

  if (!previous) return "progress";
  if (workout.e1rm > previous.e1rm) return "progress";
  if (previous.weight > 0 && workout.weight <= previous.weight * 0.95) return "deload";
  return "plateau";
}
