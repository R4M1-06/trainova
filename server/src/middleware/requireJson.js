// Requests that change data (POST, PUT, PATCH) must send a JSON body.
//
// This also protects the cookie session from cross-site request forgery: an HTML form on another
// website cannot send Content-Type: application/json, and a script on another website can only do it
// after a CORS preflight check, which the API answers only for the origins in CLIENT_ORIGIN.
export function requireJson(req, res, next) {
  if (["POST", "PUT", "PATCH"].includes(req.method) && !/^application\/json\b/i.test(req.get("Content-Type") || "")) {
    return res.status(415).json({ error: "Send the request body as JSON (Content-Type: application/json)." });
  }
  next();
}
