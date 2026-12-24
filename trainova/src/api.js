// Every call to the Express API goes through this file.
//
// VITE_API_URL is the API's address, e.g. https://trainova-api-rami.onrender.com (set at build time).
// When it is empty the app calls /api on its own origin; in development the Vite server forwards
// those requests to the local API (see vite.config.js).
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 45_000;
const REGISTRATION_TIMEOUT_MS = 120_000;

// A failed request. status is the HTTP status (0 when the server could not be reached) and
// fields maps a form field to the server's message for it.
export class ApiError extends Error {
  constructor(status, message, fields = {}, code = "") {
    super(message);
    this.status = status;
    this.fields = fields;
    this.code = code;
  }
}

async function request(method, path, body, timeoutMs = REQUEST_TIMEOUT_MS) {
  let response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      credentials: "include", // send the session cookie, also to an API on another domain
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, "Network error");
  } finally {
    clearTimeout(timeout);
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (data === null) {
    throw new ApiError(response.status >= 500 ? response.status : 502, "API returned an invalid response");
  }
  if (!response.ok) throw new ApiError(response.status, data?.error || response.statusText, data?.fields || {}, data?.code || "");
  return data;
}

export const api = {
  me: () => request("GET", "/auth/me"),
  register: (values) => request("POST", "/auth/register", values, REGISTRATION_TIMEOUT_MS),
  resendVerification: (email) => request("POST", "/auth/resend-verification", { email }),
  verifyEmail: (token) => request("POST", "/auth/verify-email", { token }),
  login: (identifier, password) => request("POST", "/auth/login", { identifier, password }),
  requestPasswordReset: (email) => request("POST", "/auth/password-reset", { email }),
  resetPassword: (token, password) => request("POST", "/auth/password-reset/confirm", { token, password }),
  changePassword: (currentPassword, newPassword) => request("POST", "/auth/password-change", { currentPassword, newPassword }),
  logout: () => request("POST", "/auth/logout", {}),

  listWorkouts: (filters = {}) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item !== undefined && item !== null && item !== "") params.append(key, String(item));
        }
      } else if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }
    const query = params.toString();
    return request("GET", `/workouts${query ? `?${query}` : ""}`);
  },
  getWorkout: (id) => request("GET", `/workouts/${id}`),
  createWorkout: (values) => request("POST", "/workouts", values),
  updateWorkout: (id, values) => request("PUT", `/workouts/${id}`, values),
  deleteWorkout: (id) => request("DELETE", `/workouts/${id}`),
};

// Translation key (see i18n/translations.js) describing a failed request.
export function errorKey(error) {
  switch (error instanceof ApiError ? error.status : -1) {
    case 0: return "err.network";
    case 401: return "err.sessionExpired";
    case 403: return "err.forbidden";
    case 404: return "err.notFound";
    case 429: return "err.tooMany";
    default: return "err.server";
  }
}
