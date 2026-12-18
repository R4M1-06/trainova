// Blocks the request with 401 unless the session cookie belongs to a logged-in user.
export function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "You must be logged in to do that." });
  }
  next();
}
