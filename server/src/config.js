// All settings come from environment variables (see server/.env.example).
// Secrets such as the database URI and the session secret are never written in the code.

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy server/.env.example to server/.env and fill it in.`);
  }
  return value;
}

export const isProduction = process.env.NODE_ENV === "production";

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: required("MONGODB_URI"),
  sessionSecret: required("SESSION_SECRET"),
  // Front-end origins that may call the API with cookies, e.g. "https://trainova-sxe1.onrender.com".
  // Several origins can be given separated by commas. Trailing slashes are removed.
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
};
