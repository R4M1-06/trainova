import { Router } from "express";
import Workout from "../models/Workout.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { deriveStatus } from "../utils/workoutStats.js";

const router = Router();

// The only fields a client may set. owner and e1rm are always decided by the server.
const EDITABLE_FIELDS = ["exercise", "date", "muscle", "weight", "sets"];

// Every response includes the owner's id and username (never their email).
const OWNER_FIELDS = "username";

function validateId(req, res, next) {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ error: "Invalid workout id." });
  }
  next();
}

// Copies the allowed fields from the request body onto the document, validates it, then works out
// the status when the client asked for "auto" (the status needs a valid exercise, date and 1RM).
async function applyChanges(workout, body = {}) {
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) workout[field] = body[field];
  }
  const status = body.status ?? "auto";
  const auto = status === "auto";
  workout.status = auto ? "progress" : status; // placeholder until the real status is known
  await workout.validate(); // throws a ValidationError -> 400 with field messages
  if (auto) workout.status = await deriveStatus(Workout, workout);
}

// Answers 404 when the workout does not exist and 403 when it exists but belongs to someone else.
async function rejectMissingOrForeign(req, res) {
  const exists = await Workout.exists({ _id: req.params.id });
  if (!exists) return res.status(404).json({ error: "Workout not found." });
  return res.status(403).json({ error: "You can only change your own workouts." });
}

// GET /api/workouts -> 200 [workout, ...]  (public: everyone can browse the log)
router.get("/", async (req, res) => {
  const workouts = await Workout.find().populate("owner", OWNER_FIELDS).sort({ date: -1, createdAt: -1 });
  res.json(workouts);
});

// GET /api/workouts/:id -> 200 workout | 404
router.get("/:id", validateId, async (req, res) => {
  const workout = await Workout.findById(req.params.id).populate("owner", OWNER_FIELDS);
  if (!workout) return res.status(404).json({ error: "Workout not found." });
  res.json(workout);
});

// POST /api/workouts -> 201 workout  (logged-in users only; the owner is the logged-in user)
router.post("/", requireAuth, async (req, res) => {
  const workout = new Workout({ owner: req.session.userId });
  await applyChanges(workout, req.body);
  await workout.save();
  await workout.populate("owner", OWNER_FIELDS);
  res.status(201).location(`/api/workouts/${workout.id}`).json(workout);
});

// PUT /api/workouts/:id -> 200 workout | 403 | 404
// Ownership is part of the database query: a workout owned by someone else is never loaded.
router.put("/:id", requireAuth, validateId, async (req, res) => {
  const workout = await Workout.findOne({ _id: req.params.id, owner: req.session.userId });
  if (!workout) return rejectMissingOrForeign(req, res);
  await applyChanges(workout, req.body);
  await workout.save();
  await workout.populate("owner", OWNER_FIELDS);
  res.json(workout);
});

// DELETE /api/workouts/:id -> 204 | 403 | 404
router.delete("/:id", requireAuth, validateId, async (req, res) => {
  const deleted = await Workout.findOneAndDelete({ _id: req.params.id, owner: req.session.userId });
  if (!deleted) return rejectMissingOrForeign(req, res);
  res.status(204).end();
});

export default router;
