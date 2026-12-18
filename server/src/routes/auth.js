import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import User from "../models/User.js";
import { checkPassword, hashPassword, verifyPassword } from "../utils/password.js";
import { endUserSession, startUserSession } from "../session.js";

const router = Router();

// Slows down password guessing: at most 20 failed attempts per IP address every 15 minutes.
// Successful requests are not counted.
const attemptLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many attempts. Please wait a few minutes and try again." },
  });

// POST /api/auth/register  { username, email, password }  -> 201 { user }, and the user is logged in
router.post("/register", attemptLimiter(), async (req, res) => {
  const { username, email, password } = req.body ?? {};

  // Collect every problem at once so the form can show them all.
  const user = new User({ username, email });
  const fields = {};
  try {
    await user.validate(["username", "email"]); // the password hash is added after the checks
  } catch (invalid) {
    if (invalid.name !== "ValidationError") throw invalid;
    for (const [path, error] of Object.entries(invalid.errors)) {
      fields[path] = error.name === "CastError" ? `Invalid ${path}.` : error.message;
    }
  }
  const passwordError = checkPassword(password);
  if (passwordError) fields.password = passwordError;
  if (Object.keys(fields).length) {
    return res.status(400).json({ error: "Please correct the highlighted fields.", fields });
  }

  user.passwordHash = await hashPassword(password);
  await user.save(); // a taken username or email fails the unique index -> 409 in the error handler
  await startUserSession(req, user);
  res.status(201).json({ user });
});

// POST /api/auth/login  { identifier, password }  (identifier = username or email) -> 200 { user }
router.post("/login", attemptLimiter(), async (req, res) => {
  const { identifier, password } = req.body ?? {};
  if (typeof identifier !== "string" || !identifier.trim() || typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Enter your username or email and your password." });
  }

  const login = identifier.trim().toLowerCase();
  const user = await User.findOne({ $or: [{ username: login }, { email: login }] }).select("+passwordHash");
  if (!(await verifyPassword(password, user?.passwordHash))) {
    // Same message for an unknown user and a wrong password.
    return res.status(401).json({ error: "Incorrect username, email or password." });
  }

  await startUserSession(req, user);
  res.json({ user });
});

// POST /api/auth/logout -> 204, the session is deleted from the database and the cookie is cleared
router.post("/logout", async (req, res) => {
  await endUserSession(req, res);
  res.status(204).end();
});

// GET /api/auth/me -> 200 { user } when logged in, 200 { user: null } otherwise
router.get("/me", async (req, res) => {
  const { userId } = req.session;
  const user = userId ? await User.findById(userId) : null;
  if (userId && !user) await endUserSession(req, res); // the account no longer exists
  res.json({ user });
});

export default router;
