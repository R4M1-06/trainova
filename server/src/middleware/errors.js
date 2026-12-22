// Any /api route that does not exist.
export function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
}

// Turns errors thrown by routes (Express 5 catches errors from async handlers) into JSON responses
// with a fitting HTTP status. "fields" maps a form field name to its message.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.status === 503) {
    console.error(err);
    return res.status(503).json({
      error: "Account email delivery is temporarily unavailable.",
      ...(err.code ? { code: err.code } : {}),
    });
  }
  // Mongoose schema validation failed, e.g. missing exercise or negative weight.
  if (err.name === "ValidationError") {
    const fields = {};
    for (const [path, error] of Object.entries(err.errors)) {
      const field = path.split(".")[0]; // "sets.2" -> "sets"
      fields[field] ??= error.name === "CastError" ? `Invalid value for ${field}.` : error.message;
    }
    return res.status(400).json({ error: "Please correct the highlighted fields.", fields });
  }

  // A value of the wrong type in a query, e.g. a malformed id.
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }

  // Unique index violation: username or email already taken.
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "value";
    return res.status(409).json({ error: `That ${field} is already in use.`, fields: { [field]: `That ${field} is already in use.` } });
  }

  // Errors from express.json(): invalid JSON (400) or a body that is too large (413).
  if (err.expose && err.status >= 400 && err.status < 500) {
    const message = err.type === "entity.parse.failed" ? "The request body is not valid JSON." : err.message;
    return res.status(err.status).json({ error: message });
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server. Please try again." });
}
