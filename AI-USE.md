# AI Use Disclosure

## Milestone 1

The project team reports using Claude, GitHub Copilot, and OpenAI Codex during development. AI assistance included brainstorming and project scaffolding, code explanations, implementation and editing of application features, debugging, verification, and documentation. AI was also used for repetitive work and occasional GitHub interactions when that was more convenient.

AI assistance included application implementation and problem-solving, so it would not be accurate to describe its use as limited to repetitive or non-critical tasks. The team selected the project requirements and remains responsible for reviewing, testing, and understanding the submitted work.

## Milestone 2

**Tool:** Claude (Claude Code, Anthropic).

**Purpose:** implementing the Milestone 2 back end and connecting the existing React front end to it, based on the course requirements: the Express/MongoDB API, session authentication, server-side ownership checks, client-server integration, Render deployment configuration, and documentation. Claude also tested the API and the user interface locally against a temporary in-memory MongoDB database.

**Affected files and features:**

- `server/` (all files): Express app, Mongoose `User` and `Workout` schemas, registration/login/logout/session routes, bcrypt password hashing, workout CRUD routes with owner checks, error handling, CORS, cookie and security settings, and the seed script with the sample workouts moved from Milestone 1.
- `trainova/src/api.js`, `trainova/src/components/Loading.jsx`, `trainova/src/data/workoutOptions.js` (new).
- `trainova/src/App.jsx`, `pages/WorkoutList.jsx`, `pages/Login.jsx`, `pages/Register.jsx`, `pages/About.jsx`, `components/Navbar.jsx`, `components/WorkoutCard.jsx`, `components/WorkoutForm.jsx`, `i18n/translations.js`, `index.css`, `vite.config.js`: switched from browser storage to the API, with loading/error/empty states, owner-only actions, an owner filter, and new English and Arabic messages.
- `trainova/src/components/WorkoutCard.jsx` and the "Workout cards" section of `trainova/src/index.css`: visual redesign of the workout card (one bar per set showing the reps, large weight figure, estimated 1RM and volume cells, status icons, owner footer with compact Edit/Delete buttons).
- `trainova/src/components/WorkoutPlanner.jsx`, `trainova/src/components/Icon.jsx` (new) and the "Workout planner" section of `trainova/src/index.css`: visual redesign of the planner (split switch, week strip that opens on today, muscle-group panels, rest-day panel, collapsible exercise library with muscle filter chips).
- Removed `trainova/src/data/localAuth.js` and `trainova/src/data/mockWorkouts.js` (browser-only accounts and mock data).
- `render.yaml`, `README.md`, `.env.example` files, this file.

The team remains responsible for reviewing, testing, and understanding the submitted work, and each member can explain and modify the parts they present.
