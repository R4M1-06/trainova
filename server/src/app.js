import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import compression from "compression";
import { rateLimit } from "express-rate-limit";
import { config } from "./config.js";
import { MongoRateLimitStore } from "./rateLimitStore.js";
import { sessionMiddleware } from "./session.js";
import authRoutes from "./routes/auth.js";
import workoutRoutes from "./routes/workouts.js";
import { requireJson } from "./middleware/requireJson.js";
import { errorHandler, notFound } from "./middleware/errors.js";

export function createApp() {
  const app = express();

  // Render runs the app behind one proxy that terminates HTTPS. Trusting it lets Express see the
  // original https request (needed for Secure cookies) and the visitor's IP (needed for rate limits).
  app.set("trust proxy", 1);

  // Security headers. The API is called from another origin (the React site), so its responses may
  // be read cross-site; CORS below decides which origins may actually do so.
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

  // Only the React site may call the API with cookies (credentials).
  app.use(cors({ origin: config.clientOrigins, credentials: true }));

  app.use(compression());
  app.use(express.json({ limit: "10kb" }));
  app.use(sessionMiddleware());

  app.get("/", (req, res) => res.json({ name: "Trainova API", health: "/api/health", workouts: "/api/workouts" }));
  app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "database unavailable" });
  });

  app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: new MongoRateLimitStore("api"),
    skip: (req) => req.path === "/health",
    message: { error: "Too many requests. Please try again later." },
  }));
  app.use("/api", requireJson, (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    if (!config.clientOrigins.includes(req.get("Origin"))) {
      return res.status(403).json({ error: "Requests must come from an approved application origin." });
    }
    next();
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/workouts", workoutRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
