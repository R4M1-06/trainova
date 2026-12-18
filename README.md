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
| Express API (Render Web Service) | `https://<api-service>.onrender.com` (fill in after deploying) |
| API base URL | `https://<api-service>.onrender.com/api` |

The API runs on Render's free plan, which sleeps after 15 minutes without traffic. The first request
after that can take up to a minute; the app shows a "server may be waking up" message meanwhile.

## Technologies

- **Client:** React 18 (functional components and hooks), React Router 7, Vite 8, plain CSS
- **Server:** Node.js 22+, Express 5, Mongoose 9
- **Database:** MongoDB (MongoDB Atlas in production)
- **Authentication:** express-session with sessions stored in MongoDB (connect-mongo), HTTP-only
  session cookie, passwords hashed with bcrypt (bcryptjs, 12 rounds)
- **Security middleware:** helmet (security headers), cors (only the client origin, with credentials),
  express-rate-limit (login and registration attempts)
- **Hosting:** Render (Static Site + Web Service)

## Project structure

```
trainova/            React client (Vite)
  src/api.js           all fetch calls to the API
  src/App.jsx          routes and the logged-in user state
  src/pages/           WorkoutList, Login, Register, About
  src/components/      Navbar, WorkoutCard, WorkoutForm, WorkoutPlanner, Field, Loading, LanguageToggle
  src/i18n/            English and Arabic text
server/              Express API
  src/index.js         connects to MongoDB and starts the server
  src/app.js           middleware (helmet, CORS, JSON, session) and routes
  src/session.js       session and cookie settings
  src/models/          User and Workout Mongoose schemas
  src/routes/          auth.js and workouts.js
  src/middleware/      requireAuth, requireJson, error handling
  scripts/seed.js      loads the 15 sample workouts for a "demo" user
render.yaml          Render Blueprint for both services
```

## Running locally

Requirements: Node.js 22.12 or later and a MongoDB database (a free MongoDB Atlas cluster, or MongoDB
installed locally at `mongodb://127.0.0.1:27017/trainova`).

1. **API**

   ```sh
   cd server
   npm install
   cp .env.example .env      # then fill in MONGODB_URI and SESSION_SECRET
   npm run seed              # optional: sample workouts owned by user "demo" (prints its password)
   npm run dev               # http://localhost:5000, restarts on file changes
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
| `SESSION_SECRET` | yes | Long random string used to sign the session cookie |
| `CLIENT_ORIGIN` | yes in production | Origin of the React site, e.g. `https://trainova-sxe1.onrender.com`; several can be comma-separated. Defaults to `http://localhost:5173` |
| `NODE_ENV` | production | `production` on Render: turns on `Secure`, `SameSite=None`, `Partitioned` cookies |
| `PORT` | no | Port to listen on (Render sets it; defaults to 5000) |
| `SEED_PASSWORD` | no | Password for the `demo` user created by `npm run seed` |

**Client** (`trainova/.env`, or the static site's Environment settings on Render; read at build time):

| Name | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | yes in production | URL of the API without `/api`, e.g. `https://trainova-api.onrender.com`. Leave empty locally |

`.env` files are git-ignored; only the `.env.example` templates are committed.

## REST API

All responses are JSON. Workouts are returned with `id`, `exercise`, `date` (YYYY-MM-DD), `muscle`,
`weight`, `sets` (reps per set), `e1rm`, `status`, `owner` (`{ id, username }`), `createdAt`, `updatedAt`.

| Method | Path | Auth | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | – | 201 `{ user }` (and logged in) | 400 invalid fields, 409 username/email taken, 429 |
| POST | `/api/auth/login` | – | 200 `{ user }` | 400 missing fields, 401 wrong credentials, 429 |
| POST | `/api/auth/logout` | – | 204 | |
| GET | `/api/auth/me` | – | 200 `{ user }` or `{ user: null }` | |
| GET | `/api/workouts` | – | 200 `[workout]` | |
| GET | `/api/workouts/:id` | – | 200 `workout` | 400 bad id, 404 |
| POST | `/api/workouts` | logged in | 201 `workout` | 400 invalid fields, 401 |
| PUT | `/api/workouts/:id` | owner | 200 `workout` | 400, 401, 403 not the owner, 404 |
| DELETE | `/api/workouts/:id` | owner | 204 | 400, 401, 403 not the owner, 404 |
| GET | `/api/health` | – | 200 `{ status: "ok" }` | 503 database unavailable |

`POST /api/workouts` and `PUT` accept `exercise`, `date`, `muscle`, `weight`, `sets` and `status`
(`auto`, `progress`, `plateau` or `deload`). The server always sets `owner` to the logged-in user and
calculates `e1rm` itself; those fields are ignored if sent.

## Security notes

- Passwords are hashed with bcrypt before saving; the hash is excluded from queries by default and
  removed from every JSON response. Login gives the same answer for an unknown user and a wrong password.
- Sessions are stored server-side in MongoDB. The browser only gets an `HttpOnly` cookie with a signed
  random id. A new session id is issued on login, and logout destroys the session and clears the cookie.
- Ownership is enforced on the server: update and delete look the workout up with
  `{ _id, owner: <logged-in user> }`, so another user's workout is never loaded or changed. The React
  app also hides Edit and Delete on workouts that are not yours.
- Requests that change data must be JSON (`415` otherwise). Together with the CORS whitelist this stops
  other websites from sending forged requests with the user's cookie.
- Login and registration allow 20 failed attempts per IP address every 15 minutes.
- Secrets live only in environment variables.

## Deploying to Render

1. **MongoDB Atlas:** create a free cluster, a database user, and under Network Access allow
   `0.0.0.0/0` (Render's free services have no fixed IP). Copy the connection string and add the
   database name, e.g. `mongodb+srv://user:pass@cluster.mongodb.net/trainova?retryWrites=true&w=majority`.
2. **API (Web Service):** New > Web Service > this repository. Root directory `server`, build command
   `npm install`, start command `npm start`, health check path `/api/health`. Environment:
   `NODE_ENV=production`, `MONGODB_URI`, `SESSION_SECRET` (a long random value), `CLIENT_ORIGIN` = the
   static site URL (no trailing slash).
3. **Client (Static Site):** in the existing static site, add the environment variable `VITE_API_URL` =
   the API service URL, then redeploy so Vite builds it in. Keep the rewrite rule `/*` → `/index.html`.
4. Optionally run `npm run seed` locally with `MONGODB_URI` pointing to Atlas to load the sample workouts.

`render.yaml` describes the same setup as a Blueprint.

**Why the cookie settings matter:** the client (`trainova-….onrender.com`) and the API
(`trainova-api.onrender.com`) are different sites to the browser. The session cookie is therefore sent
with `SameSite=None; Secure; Partitioned`, every `fetch` uses `credentials: "include"`, and the API's
CORS settings allow exactly the client origin with credentials. Express trusts Render's proxy
(`trust proxy`) so it knows the original request was HTTPS and is allowed to send a `Secure` cookie.

## Submission archive

Create the source archive from the committed files so that `node_modules` and `.env` are never included:

```sh
git archive --format=zip -o trainova.zip HEAD
```

## Contributions

To be completed by the team: what each student implemented and reviewed (see the git history).

- **Obida Mohannad Khatib (2440169):** _to be completed_
- **Rami M.Y Alghreeb (2433727):** _to be completed_
- **Amal AlRaqab (2431983):** _to be completed_

AI assistance is declared in [AI-USE.md](AI-USE.md).
