import nodemailer from "nodemailer";
import { config } from "../config.js";

let transporter;

export function emailIsConfigured() {
  return Boolean(
    (config.emailRelay.url && config.emailRelay.secret) ||
    (config.smtp.host && config.smtp.user && config.smtp.password && config.smtp.from)
  );
}

export async function sendAccountEmail(to, subject, text) {
  if (!emailIsConfigured()) {
    const error = new Error("Email delivery is not configured.");
    error.status = 503;
    error.code = "email_not_configured";
    throw error;
  }

  if (config.emailRelay.url && config.emailRelay.secret) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const response = await fetch(config.emailRelay.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: config.emailRelay.secret,
          to,
          subject,
          text,
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok !== true) {
        throw new Error(data?.error || `Email relay returned HTTP ${response.status}`);
      }
      return;
    } catch (cause) {
      const error = new Error("Email delivery failed.");
      error.status = 503;
      error.code = "email_delivery_failed";
      error.cause = cause;
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  transporter ??= nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,
    auth: { user: config.smtp.user, pass: config.smtp.password },
  });
  try {
    await transporter.sendMail({ from: config.smtp.from, to, subject, text });
  } catch (cause) {
    const error = new Error("Email delivery failed.");
    error.status = 503;
    error.code = "email_delivery_failed";
    error.cause = cause;
    throw error;
  }
}
