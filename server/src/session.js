import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";
import { config, isProduction } from "./config.js";

export const SESSION_COOKIE = "trainova.sid";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// The cookie only holds a random session id; the session data (the user id) is stored in MongoDB.
//
// In production the React site and the API run on different onrender.com sub-domains, which browsers
// treat as different sites. A cookie is only sent on such cross-site requests when it is
// SameSite=None and Secure (HTTPS only). Partitioned (CHIPS) keeps it working in browsers that
// block ordinary third-party cookies. Locally both run on localhost, so SameSite=Lax over HTTP is fine.
export const cookieOptions = {
  httpOnly: true, // JavaScript in the page cannot read the cookie
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  partitioned: isProduction,
  path: "/",
};

export function sessionMiddleware() {
  return session({
    name: SESSION_COOKIE,
    secret: config.sessionSecret,
    resave: false, // do not rewrite unchanged sessions
    saveUninitialized: false, // no cookie until the user logs in
    cookie: { ...cookieOptions, maxAge: SEVEN_DAYS_MS },
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: "sessions",
      ttl: SEVEN_DAYS_MS / 1000, // MongoDB deletes expired sessions automatically
      touchAfter: 24 * 60 * 60, // refresh the expiry at most once a day
    }),
  });
}

// Starts a fresh session for the user. A new session id is issued on login so that an id
// obtained before logging in can never become a logged-in session (session fixation).
export function startUserSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      req.session.sessionVersion = user.sessionVersion || 0;
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });
}

export function endUserSession(req, res) {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) return reject(err);
      res.clearCookie(SESSION_COOKIE, cookieOptions); // same attributes, or the browser keeps it
      resolve();
    });
  });
}
