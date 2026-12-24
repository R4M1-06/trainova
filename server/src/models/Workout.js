import mongoose from "mongoose";
import { estimateOneRepMax } from "../utils/workoutStats.js";

export const MUSCLES = ["Chest", "Back", "Legs", "Shoulders", "Arms"];
export const STATUSES = ["progress", "plateau", "deload"];

// A real calendar date written as YYYY-MM-DD (stored as text so it sorts correctly and has no time zone).
function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const workoutSchema = new mongoose.Schema(
  {
    exercise: {
      type: String,
      required: [true, "Exercise is required."],
      trim: true,
      maxlength: [80, "Exercise name must be at most 80 characters."],
    },
    date: {
      type: String,
      required: [true, "Date is required."],
      validate: { validator: isCalendarDate, message: "Date must be a valid YYYY-MM-DD date." },
    },
    muscle: {
      type: String,
      required: [true, "Muscle is required."],
      enum: { values: MUSCLES, message: `Muscle must be one of: ${MUSCLES.join(", ")}.` },
    },
    weight: {
      type: Number,
      required: [true, "Weight is required."],
      min: [0, "Weight cannot be negative."],
      max: [1000, "Weight must be at most 1000 kg."],
    },
    // Reps of each set, e.g. [8, 8, 6]
    sets: {
      type: [Number],
      validate: {
        validator: (sets) =>
          sets.length >= 1 && sets.length <= 20 && sets.every((reps) => Number.isInteger(reps) && reps >= 1 && reps <= 100),
        message: "Sets must be 1 to 20 whole numbers of reps between 1 and 100.",
      },
    },
    // Calculated by the server before validation, never taken from the request.
    e1rm: { type: Number },
    status: {
      type: String,
      required: [true, "Status is required."],
      enum: { values: STATUSES, message: `Status must be one of: auto, ${STATUSES.join(", ")}.` },
    },
    // The user who created the record. Only this user may update or delete it.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    starterWorkoutKey: { type: String, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(doc, ret) {
        delete ret._id;
        return ret;
      },
    },
  }
);

workoutSchema.index({ date: -1, createdAt: -1, _id: -1 });
workoutSchema.index({ owner: 1, date: -1, createdAt: -1, _id: -1 });
workoutSchema.index(
  { owner: 1, exercise: 1, date: -1, createdAt: -1 },
  { collation: { locale: "en", strength: 2 } }
);
workoutSchema.index({ weight: -1, _id: 1 });
workoutSchema.index({ e1rm: -1, _id: 1 });
workoutSchema.index(
  { owner: 1, starterWorkoutKey: 1 },
  { unique: true, partialFilterExpression: { starterWorkoutKey: { $type: "string" } } }
);

workoutSchema.pre("validate", function () {
  if (Array.isArray(this.sets) && Number.isFinite(this.weight)) {
    this.e1rm = estimateOneRepMax(this.weight, this.sets);
  }
});

export default mongoose.model("Workout", workoutSchema);
