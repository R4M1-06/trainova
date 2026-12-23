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
const sessionSecret = required("SESSION_SECRET");
if (Buffer.byteLength(sessionSecret, "utf8") < 32) {
  throw new Error("SESSION_SECRET must contain at least 32 bytes of random data.");
}
const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);
if (clientOrigins.length === 0) {
  throw new Error("CLIENT_ORIGIN must contain at least one application origin.");
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: required("MONGODB_URI"),
  sessionSecret,
  // Front-end origins that may call the API with cookies, e.g. "https://trainova-sxe1.onrender.com".
  // Several origins can be given separated by commas. Trailing slashes are removed.
  clientOrigins,
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    password: process.env.SMTP_PASSWORD || "",
    from: process.env.SMTP_FROM || "",
  },
  emailRelay: {
    url: process.env.EMAIL_RELAY_URL || "",
    secret: process.env.EMAIL_RELAY_SECRET || "",
  },
};
