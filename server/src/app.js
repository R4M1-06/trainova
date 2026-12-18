import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { config } from "./config.js";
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

  app.use(express.json({ limit: "10kb" }));
  app.use(sessionMiddleware());

  app.get("/", (req, res) => res.json({ name: "Trainova API", health: "/api/health", workouts: "/api/workouts" }));
  app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "database unavailable" });
  });

  app.use("/api", requireJson);
  app.use("/api/auth", authRoutes);
  app.use("/api/workouts", workoutRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
