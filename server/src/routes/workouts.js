import { Router } from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Workout, { MUSCLES, STATUSES } from "../models/Workout.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { deriveStatus } from "../utils/workoutStats.js";
import { ensureStarterWorkouts } from "../utils/ensureStarterWorkouts.js";
import { workoutSearchTerms } from "../utils/workoutSearch.js";

const router = Router();

// The only fields a client may set. owner and e1rm are always decided by the server.
const EDITABLE_FIELDS = ["exercise", "date", "muscle", "weight", "sets"];

// Every response includes the owner's id and username (never their email).
const OWNER_FIELDS = "username";
const PAGE_SIZE_MAX = 50;
const PAGE_MAX = 1000;
const SORTS = {
  "date-desc": { date: -1, createdAt: -1, _id: -1 },
  "date-asc": { date: 1, createdAt: 1, _id: 1 },
  "weight-desc": { weight: -1, _id: 1 },
  "weight-asc": { weight: 1, _id: 1 },
  "e1rm-desc": { e1rm: -1, _id: 1 },
  "e1rm-asc": { e1rm: 1, _id: 1 },
};

function positiveInteger(value, fallback, maximum) {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= maximum ? parsed : null;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

// GET /api/workouts -> paginated shared log
router.get("/", async (req, res) => {
  const page = positiveInteger(req.query.page, 1, PAGE_MAX);
  const pageSize = positiveInteger(req.query.pageSize, 24, PAGE_SIZE_MAX);
  if (!page || !pageSize) {
    return res.status(400).json({ error: `Page must be 1–${PAGE_MAX} and pageSize must be 1–${PAGE_SIZE_MAX}.` });
  }
  const sort = SORTS[req.query.sort || "date-desc"];
  if (!sort) return res.status(400).json({ error: "Invalid workout sort." });
  const filter = {};
  if (req.query.muscle && req.query.muscle !== "all") {
    if (!MUSCLES.includes(req.query.muscle)) return res.status(400).json({ error: "Invalid muscle filter." });
    filter.muscle = req.query.muscle;
  }
  if (req.query.status && req.query.status !== "all") {
    if (!STATUSES.includes(req.query.status)) return res.status(400).json({ error: "Invalid status filter." });
    filter.status = req.query.status;
  }
  if (req.query.owner === "mine") {
    filter.owner = req.session.userId ? new mongoose.Types.ObjectId(req.session.userId) : null;
  }
  if (req.session.userId) await ensureStarterWorkouts(req.session.userId);
  const terms = workoutSearchTerms(req.query.q, req.query.qAlt);
  if (terms.length) {
    filter.$or = [...new Set(terms)].map((term) => ({ exercise: new RegExp(escapeRegExp(term), "i") }));
  }
  const [workouts, total] = await Promise.all([
    Workout.aggregate([
      { $match: filter },
      { $sort: sort },
      { $skip: (page - 1) * pageSize },
      { $limit: pageSize },
      {
        $lookup: {
          from: User.collection.name,
          localField: "owner",
          foreignField: "_id",
          pipeline: [{ $project: { username: 1 } }],
          as: "_owner",
        },
      },
      { $unwind: { path: "$_owner", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          id: { $toString: "$_id" },
          exercise: 1,
          date: 1,
          muscle: 1,
          weight: 1,
          sets: 1,
          e1rm: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          owner: {
            $cond: [
              { $ifNull: ["$_owner._id", false] },
              { id: { $toString: "$_owner._id" }, username: "$_owner.username" },
              null,
            ],
          },
        },
      },
    ]),
    Workout.countDocuments(filter),
  ]);
  res.json({ items: workouts, page, pageSize, total, hasMore: page * pageSize < total });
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

// PUT /api/workouts/:id -> 200 workout | 404
// Ownership is part of the database query: a workout owned by someone else is never loaded.
router.put("/:id", requireAuth, validateId, async (req, res) => {
  const workout = await Workout.findOne({ _id: req.params.id, owner: req.session.userId });
  if (!workout) return res.status(404).json({ error: "Workout not found." });
  await applyChanges(workout, req.body);
  await workout.save();
  await workout.populate("owner", OWNER_FIELDS);
  res.json(workout);
});

// DELETE /api/workouts/:id -> 204 | 404
router.delete("/:id", requireAuth, validateId, async (req, res) => {
  const deleted = await Workout.findOneAndDelete({ _id: req.params.id, owner: req.session.userId });
  if (!deleted) return res.status(404).json({ error: "Workout not found." });
  res.status(204).end();
});

export default router;
