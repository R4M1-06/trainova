import User from "../models/User.js";
import { endUserSession } from "../session.js";

// Blocks the request with 401 unless the session cookie belongs to a logged-in user.
export async function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "You must be logged in to do that." });
  }
  const user = await User.findById(req.session.userId).select("sessionVersion");
  if (!user || (req.session.sessionVersion ?? 0) !== user.sessionVersion) {
    await endUserSession(req, res);
    return res.status(401).json({ error: "Your session has ended. Please log in again." });
  }
  next();
}
