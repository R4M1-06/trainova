# Trainova

Trainova is a full-stack MERN workout log. Everyone can browse the shared log of workout sessions,
search, filter and sort it, and use the weekly workout planner. After creating an account, users can
add their own sessions; only the owner of a session can edit or delete it. Each session shows the
weight, reps per set, an estimated one-rep max (Epley formula) and a progress status
(progress / plateau / deload) that the server can work out automatically from the previous session of
the same exercise. The interface is available in English and Arabic (right-to-left).

## Deployed URLs

| Part | URL |
| --- | --- |
| React client (Render Static Site) | https://trainova-sxe1.onrender.com |
| Express API (Render Web Service) | https://trainova-api-rami.onrender.com |
| API base URL | https://trainova-api-rami.onrender.com/api |

The API runs on Render's free plan, which sleeps after 15 minutes without traffic. The first request
after that can take up to a minute. Account creation allows up to two minutes for the API to wake and
attempt email delivery, and displays a status message while it waits.

## Technologies

- **Client:** React 18 (functional components and hooks), React Router 7, Vite 8, plain CSS
- **Server:** Node.js 22+, Express 5, Mongoose 9
- **Database:** MongoDB (MongoDB Atlas in production)
- **Authentication:** express-session with sessions stored in MongoDB (connect-mongo), HTTP-only
  session cookie, verified email, password reset and bcrypt password hashes (12 rounds)
- **Security middleware:** helmet, allowlisted CORS plus explicit Origin checks, persistent MongoDB
  rate limits and API compression; static-site security headers are defined in `render.yaml`
- **Hosting:** Render (Static Site + Web Service)

## Project structure

```
trainova/            React client (Vite)
  src/api.js           all fetch calls to the API
  src/App.jsx          routes and the logged-in user state
  src/pages/           WorkoutList, Login, Register, email verification, password reset and change, About
  src/components/      Navbar, WorkoutCard, WorkoutForm, WorkoutPlanner, Field, Loading, LanguageToggle
  src/i18n/            English and Arabic text
server/              Express API
  src/index.js         connects to MongoDB and starts the server
  src/app.js           middleware (helmet, CORS, JSON, session) and routes
  src/session.js       session and cookie settings
  src/rateLimitStore.js persistent shared API rate-limit store
  src/models/          User and Workout Mongoose schemas
  src/routes/          auth.js and workouts.js
  src/middleware/      requireAuth, requireJson, error handling
  scripts/seed.js      loads the 15 sample workouts for a "demo" user
render.yaml          Render Blueprint for both services
```

## Running locally

Requirements: Node.js 22.12 or later, a MongoDB database (a free MongoDB Atlas cluster, or MongoDB
installed locally at `mongodb://127.0.0.1:27017/trainova`), and a configured email relay or SMTP provider.
Account creation is rejected until verification email delivery is configured.

1. **API**

   ```sh
   cd server
   npm install
   cp .env.example .env      # fill in MONGODB_URI, SESSION_SECRET, and email provider settings
   npm run seed              # optional: sample workouts owned by user "demo" (prints its password)
   npm run dev               # http://localhost:5000, restarts on file changes
   npm test                  # password, rate-limit, and email relay tests
   ```

2. **Client** (in a second terminal)

   ```sh
   cd trainova
   npm install
   npm run dev               # http://localhost:5173
   ```

   In development the Vite server forwards `/api` requests to `http://localhost:5000`, so no client
   environment variable is needed.

Production build of the client: `npm run build` (output in `trainova/dist`), preview with `npm run preview`.

## Environment variables

**Server** (`server/.env` locally, the service's Environment settings on Render):

| Name | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string, including the database name (e.g. `.../trainova?...`) |
| `SESSION_SECRET` | yes | At least 32 random bytes used to sign the session cookie |
| `CLIENT_ORIGIN` | yes in production | Origin of the React site, e.g. `https://trainova-sxe1.onrender.com`; several can be comma-separated. Defaults to `http://localhost:5173` |
| `NODE_ENV` | production | `production` on Render: turns on `Secure`, `SameSite=None`, `Partitioned` cookies |
| `PORT` | no | Port to listen on (Render sets it; defaults to 5000) |
| `SEED_PASSWORD` | no | Password for the `demo` user created by `npm run seed` |
| `EMAIL_RELAY_URL` | required for relay | HTTPS address that sends the email, e.g. a Google Apps Script web app. It receives a JSON `POST` with `secret`, `to`, `subject` and `text`, and must answer with JSON containing `ok: true` |
| `EMAIL_RELAY_SECRET` | for email by relay | Shared secret sent with every relay request, so the relay can reject other callers |
| `SMTP_HOST` | for email by SMTP | SMTP server hostname |
| `SMTP_PORT` | no | SMTP server port, commonly 587 or 465. Defaults to 587 |
| `SMTP_SECURE` | no | Set `true` for implicit TLS, commonly with port 465 |
| `SMTP_USER` / `SMTP_PASSWORD` | for email by SMTP | SMTP credentials |
| `SMTP_FROM` | for email by SMTP | Verified sender address |

Account emails go through the relay when both `EMAIL_RELAY_*` values are set, otherwise through SMTP.
At least one complete provider configuration is required before registration will create an account;
without one, registration returns `503` instead of silently verifying an account without sending email.

**Client** (`trainova/.env`, or the static site's Environment settings on Render; read at build time):

| Name | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | yes in production | URL of the API without `/api`, e.g. `https://trainova-api-rami.onrender.com`. Leave empty locally |

`.env` files are git-ignored; only the `.env.example` templates are committed.

## REST API

All responses are JSON. Workouts are returned with `id`, `exercise`, `date` (YYYY-MM-DD), `muscle`,
`weight`, `sets` (reps per set), `e1rm`, `status`, `owner` (`{ id, username }`), `createdAt`, `updatedAt`.

| Method | Path | Auth | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | – | 201 verification instructions | 400 invalid fields, 409 username/email taken, 429, 503 email not configured or not delivered |
| POST | `/api/auth/verify-email` | – | 200 verified | 400 invalid or expired token |
| POST | `/api/auth/resend-verification` | – | 200 generic response | 429, 503 email not configured |
| POST | `/api/auth/login` | – | 200 `{ user }` | 400 missing fields, 401 wrong credentials, 403 email not verified, 429 |
| POST | `/api/auth/password-reset` | – | 200 generic response | 429 |
| POST | `/api/auth/password-reset/confirm` | – | 200 password changed | 400 invalid token or password |
| POST | `/api/auth/password-change` | logged in | 204, all sessions of the account end | 400 wrong current password or invalid new password, 401 |
| POST | `/api/auth/logout` | – | 204 | |
| GET | `/api/auth/me` | – | 200 `{ user }` or `{ user: null }` | |
| GET | `/api/workouts` | – | 200 `{ items, page, pageSize, total, hasMore }` | 400 invalid query |
| GET | `/api/workouts/:id` | – | 200 `workout` | 400 bad id, 404 |
| POST | `/api/workouts` | logged in | 201 `workout` | 400 invalid fields, 401 |
| PUT | `/api/workouts/:id` | owner | 200 `workout` | 400, 401, 404 missing or not yours |
| DELETE | `/api/workouts/:id` | owner | 204 | 400, 401, 404 missing or not yours |
| GET | `/api/health` | – | 200 `{ status: "ok" }` | 503 database unavailable |

`POST /api/workouts` and `PUT` accept `exercise`, `date`, `muscle`, `weight`, `sets` and `status`
(`auto`, `progress`, `plateau` or `deload`). The server always sets `owner` to the logged-in user and
calculates `e1rm` itself; those fields are ignored if sent.
Workout listing is paginated (24 by default, maximum 50 per page and 1,000 pages) and supports `page`, `pageSize`, `q`, `qAlt`,
`muscle`, `status`, `owner=mine`, and the supported sort values. The client loads additional pages on
demand, and performs filtering/searching in MongoDB rather than downloading the whole collection.
For signed-in users, the first workout-list request creates personal copies of the sample workouts,
so those cards show that user's username and can be edited or deleted. The copies are only provisioned
once; deleting one does not recreate it. The public demo workouts remain owned by `demo`.

## Security notes

- New and reset passwords require at least 12 characters, reject a short denylist of common passwords,
  and are hashed with bcrypt before saving. Verification/reset tokens are random, expire, and are stored
  only as hashes.
- Existing accounts are kept verified during the one-time schema migration; new registrations require
  email verification. Resetting or changing a password increments a
  session version so existing logins expire.
- Sessions are stored server-side in MongoDB. The browser only gets an `HttpOnly` cookie with a signed
  random id. A new session id is issued on login, and logout destroys the session and clears the cookie.
- Ownership is enforced on the server: update and delete look the workout up with
  `{ _id, owner: <logged-in user> }`, so another user's workout is never loaded or changed. A missing
  workout and a workout owned by someone else both return 404. The React
  app also hides Edit and Delete on workouts that are not yours.
- Requests that change data must be JSON (`415` otherwise) and include an exact allowlisted `Origin`.
- Persistent MongoDB-backed limits apply globally (300 API requests per IP / 15 minutes), to
  registrations (8 / IP / hour), login (20 failed / IP / 15 minutes and 10 failed / account / hour),
  and email actions (20 / IP / hour and 20 / address / hour).
- MongoDB rate limits and sessions use the existing Mongoose connection. Workout list and status
  lookups have supporting indexes; API responses are compressed.
- The workout log, exercise details, and usernames are public by design. Registration reports duplicate
  usernames/emails with a 409 and the corresponding field for usability, which can disclose account
  existence. The About page and submission materials intentionally retain the team members' student IDs;
  do not put other private data there.
- Secrets live only in environment variables.

## Deploying to Render

1. **MongoDB Atlas:** create a free cluster and a database user restricted to `readWrite` on the
   `trainova` database. Under Network Access allow `0.0.0.0/0` (Render's free services have no fixed IP).
   Use a unique, long database password. Copy the connection string and add the
   database name, e.g. `mongodb+srv://user:pass@cluster.mongodb.net/trainova?retryWrites=true&w=majority`.
2. **API (Web Service):** New > Web Service > this repository. Root directory `server`, build command
   `npm install`, start command `npm start`, health check path `/api/health`. Environment:
   `NODE_ENV=production`, `MONGODB_URI`, `SESSION_SECRET` (at least 32 random bytes), `CLIENT_ORIGIN` = the
   static site URL (no trailing slash), and the email settings (`EMAIL_RELAY_URL` and `EMAIL_RELAY_SECRET`,
   or the `SMTP_*` values). Keep the relay secret, SMTP credentials and database credentials in Render's
   environment settings only.
3. **Client (Static Site):** in the existing static site, add the environment variable `VITE_API_URL` =
   the API service URL, then redeploy so Vite builds it in. Keep the rewrite rule `/*` → `/index.html`.
4. Optionally run `npm run seed` locally with `MONGODB_URI` pointing to Atlas to load the sample workouts.

`render.yaml` describes the same setup as a Blueprint.

**Cookie/browser compatibility:** the default Render client and API hosts are cross-site. The API sets
`SameSite=None; Secure; Partitioned`, fetch sends credentials, and the server validates both CORS and
the request `Origin`. Browser third-party-cookie policies can still vary. For the most reliable Safari
and privacy-mode behavior, use client and API hostnames under the same custom registrable domain (for
example `app.example.com` and `api.example.com`) and set `CLIENT_ORIGIN`/`VITE_API_URL` accordingly.

The Render free API sleeps after inactivity. An uptime monitor can request `/api/health` every five
minutes to reduce cold starts; this uses the API's health route, which is excluded from request limits.

The CSP, frame, MIME-sniffing, referrer and permissions headers for the static site are configured in
`render.yaml` and apply to Blueprint deployments. A static site created by hand in the Render dashboard
needs the same headers added in its settings.

## Submission archive

Create the source archive from the committed files so that `node_modules` and `.env` are never included:

```sh
git archive --format=zip -o trainova.zip HEAD
```

## Contributions

Based on the repository git history. The commits behind each summary are listed in
[contribution-summary.md](contribution-summary.md).

- **Rami M.Y Alghreeb (`R4M1-06`, 2433727):**
  - *Milestone 1:* Built the initial React + Vite SPA prototype (`WorkoutList`, `WorkoutCard`, `Navbar`, `Field`, routing, mock data, Render config), added the weekly `WorkoutPlanner` and exercise library, designed the glassmorphism theme and responsive menu/modal, added English/Arabic internationalization (`LanguageContext`, `LanguageToggle`, `translations`), configured Render SPA fallback and assets, and prepared Milestone 1 submission docs.
  - *Milestone 2:* Hardened authentication and the Express API (email verification, forgot/reset/change password flows, SMTP-optional account flows, MongoDB-backed rate-limit store, server tests, security headers), fixed deployed API startup handling, seeded live demo data, and updated deployment documentation and submission links (`trainova-sxe1` / `trainova-api-rami`).
- **Amal AlRaqab (`amal alraqab`, 2431983):**
  - *Milestone 1:* Implemented browser-based account registration, login, and logout (`localAuth.js`, `Login`, `Register`, `App`, `Navbar`), workout creation, editing, and deletion (`WorkoutForm`, `WorkoutList`, `WorkoutCard`), and updated project documentation.
  - *Milestone 2:* Integrated and pushed the initial Express 5 + Mongoose backend (`server/`), session authentication, owner-enforced CRUD routes, and React API integration (`api.js`); set up MongoDB Atlas and deployed a working Render pair (`trainova-wjqy` / `trainova-1`) with CORS configuration; and aligned the `WorkoutForm` `Weight (kg)` field with the rest of the row (plus `placeholder` hint and `align-items: start`).
- **Obida Mohannad Khatib (`Obida Khatib`, 2440169):**
  - *Milestone 1:* Built and styled the `About` page with project overview, feature list, and team section, translated it into Arabic (`About.jsx`, `translations.js`, `index.css`), and merged PR #1 into `main`.
  - *Milestone 2:* Added explicit `id` and `name` attributes to the workout filter controls in `WorkoutList.jsx` for improved accessibility and form semantics.

AI assistance is declared in [AI-USE.md](AI-USE.md).
