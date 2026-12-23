import { Router } from "express";
import { createHash, randomBytes } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import User from "../models/User.js";
import { checkPassword, hashPassword, verifyPassword } from "../utils/password.js";
import { endUserSession, startUserSession } from "../session.js";
import { config } from "../config.js";
import { MongoRateLimitStore } from "../rateLimitStore.js";
import { emailIsConfigured, sendAccountEmail } from "../utils/email.js";

const router = Router();

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: new MongoRateLimitStore("registration"),
  message: { error: "Too many attempts. Please wait a few minutes and try again." },
});
const loginIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: new MongoRateLimitStore("login-ip"),
  message: { error: "Too many attempts. Please wait a few minutes and try again." },
});
const loginAccountLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => createHash("sha256").update(String(req.body?.identifier || "").trim().toLowerCase()).digest("hex"),
  skip: (req) => typeof req.body?.identifier !== "string" || !req.body.identifier.trim(),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: new MongoRateLimitStore("login-account"),
  message: { error: "Too many attempts. Please wait before trying this account again." },
});
const accountEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: new MongoRateLimitStore("account-email"),
  message: { error: "Too many email requests. Please try again later." },
});
const emailAddressLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => createHash("sha256").update(String(req.body?.email || "").trim().toLowerCase()).digest("hex"),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  store: new MongoRateLimitStore("email-address"),
  message: { error: "Too many email requests. Please try again later." },
});

function newToken() {
  return randomBytes(32).toString("hex");
}

function tokenHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

function clientLink(path, token) {
  return `${config.clientOrigins[0]}${path}?token=${encodeURIComponent(token)}`;
}

async function sendEmailWithoutRevealingAccount(to, subject, text, purpose) {
  try {
    await sendAccountEmail(to, subject, text);
  } catch (error) {
    console.error("Account email delivery failed.", {
      purpose,
      code: error.code || "unknown",
      responseCode: error.responseCode || null,
      smtpCode: error.cause?.code || null,
      smtpMessage: error.cause?.message || null,
      smtpResponse: error.cause?.response || null,
    });
  }
}

// POST /api/auth/register { username, email, password } -> 201 verification instructions
router.post("/register", registrationLimiter, async (req, res) => {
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

  const token = newToken();
  user.passwordHash = await hashPassword(password);
  if (emailIsConfigured()) {
    user.emailVerificationTokenHash = tokenHash(token);
    user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  } else {
    user.emailVerified = true;
  }
  await user.save();
  if (emailIsConfigured()) {
    await sendAccountEmail(
      user.email,
      "Verify your Trainova email",
      `Verify your email within 24 hours: ${clientLink("/verify-email", token)}`
    );
    res.status(201).json({ message: "Check your email to verify your account." });
  } else {
    await startUserSession(req, user);
    res.status(201).json({
      message: "Account created.",
      user,
    });
  }
});

// POST /api/auth/login  { identifier, password }  (identifier = username or email) -> 200 { user }
router.post("/login", loginIpLimiter, loginAccountLimiter, async (req, res) => {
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
  if (!user.emailVerified) {
    return res.status(403).json({ error: "Verify your email before logging in.", code: "email_not_verified" });
  }

  await startUserSession(req, user);
  res.json({ user });
});

router.post("/resend-verification", accountEmailLimiter, emailAddressLimiter, async (req, res) => {
  if (!emailIsConfigured()) {
    return res.status(503).json({ error: "Account email delivery is not configured.", code: "email_not_configured" });
  }
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const user = email ? await User.findOne({ email }) : null;
  if (user && !user.emailVerified && emailIsConfigured()) {
    const token = newToken();
    user.emailVerificationTokenHash = tokenHash(token);
    user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();
    await sendEmailWithoutRevealingAccount(
      user.email,
      "Verify your Trainova email",
      `Verify your email within 24 hours: ${clientLink("/verify-email", token)}`,
      "verification"
    );
  }
  res.json({ message: "If the account needs verification, an email will be sent." });
});

router.post("/verify-email", async (req, res) => {
  const token = typeof req.body?.token === "string" ? req.body.token : "";
  const user = token
    ? await User.findOne({
        emailVerificationTokenHash: tokenHash(token),
        emailVerificationExpiresAt: { $gt: new Date() },
      }).select("+emailVerificationTokenHash +emailVerificationExpiresAt")
    : null;
  if (!user) return res.status(400).json({ error: "This verification link is invalid or expired." });
  user.emailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();
  res.json({ message: "Email verified. You can now log in." });
});

router.post("/password-reset", accountEmailLimiter, emailAddressLimiter, async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const user = email ? await User.findOne({ email }) : null;
  if (!user) {
    return res.json({ message: "If the account exists, a password reset email will be sent." });
  }

  const token = newToken();
  user.passwordResetTokenHash = tokenHash(token);
  user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  if (emailIsConfigured()) {
    await sendEmailWithoutRevealingAccount(
      user.email,
      "Reset your Trainova password",
      `Reset your password within one hour: ${clientLink("/reset-password", token)}`,
      "password-reset"
    );
    return res.json({ message: "If the account exists, a password reset email will be sent." });
  }

  res.json({ message: "If the account exists, a password reset email will be sent." });
});

router.post("/password-reset/confirm", async (req, res) => {
  const { token, password } = req.body ?? {};
  const passwordError = checkPassword(password);
  if (passwordError) {
    return res.status(400).json({ error: "Choose a stronger password.", fields: { password: passwordError } });
  }
  const user = typeof token === "string" && token
    ? await User.findOne({
        passwordResetTokenHash: tokenHash(token),
        passwordResetExpiresAt: { $gt: new Date() },
      }).select("+passwordResetTokenHash +passwordResetExpiresAt")
    : null;
  if (!user) return res.status(400).json({ error: "This password reset link is invalid or expired." });
  user.passwordHash = await hashPassword(password);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.sessionVersion += 1;
  await user.save();
  res.json({ message: "Password reset. You can now log in." });
});

router.post("/password-change", async (req, res) => {
  const { userId } = req.session;
  const user = userId ? await User.findById(userId).select("+passwordHash") : null;
  if (!user) return res.status(401).json({ error: "Please log in again." });

  const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    return res.status(400).json({ error: "Current password is incorrect.", fields: { currentPassword: "Incorrect password." } });
  }

  const passwordError = checkPassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: "Choose a stronger password.", fields: { newPassword: passwordError } });
  }
  if (currentPassword === newPassword) {
    return res.status(400).json({ error: "Choose a different password.", fields: { newPassword: "Choose a different password." } });
  }

  user.passwordHash = await hashPassword(newPassword);
  user.sessionVersion += 1;
  await user.save();
  await endUserSession(req, res);
  res.status(204).end();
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
  if (user && (req.session.sessionVersion ?? 0) !== user.sessionVersion) {
    await endUserSession(req, res);
    return res.json({ user: null });
  }
  res.json({ user });
});

export default router;
