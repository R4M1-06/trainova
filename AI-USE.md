# AI Use Disclosure

The Trainova team used AI tools as development assistants alongside our own planning, feature selection, configuration, testing, and deployment work. The team defined the project requirements, set up MongoDB Atlas and Render hosting, verified behavior in the live browser, and remains responsible for reviewing, understanding, and explaining the submitted code.

## Milestone 1

- **Tools:** Claude, GitHub Copilot, and OpenAI Codex.
- **Purpose:** Assisting with brainstorming, project scaffolding, code explanations, debugging, implementing and editing front-end features, documentation, and occasional Git/GitHub workflow help.
- **Notes:** Because AI assistance contributed to implementation and problem-solving in addition to review and debugging, the team discloses it here rather than describing it as limited to minor syntax completion.

## Milestone 2

- **Tools:** Claude (Claude Code, Anthropic) and Gemini (Antigravity).
- **Purpose:**
  - *Claude Code:* Assisting with building and connecting the Milestone 2 Express/MongoDB back end to the React front end—covering the API routes, Mongoose schemas, session authentication, server-side ownership checks, security middleware, Render configuration, UI redesigns for workout cards and planner, local testing against an in-memory MongoDB database, and documentation drafts.
  - *Gemini (Antigravity):* Assisting with syncing and pushing Milestone 2 changes to GitHub, guiding MongoDB Atlas and Render deployment, troubleshooting build and CORS configuration (`CLIENT_ORIGIN`), reviewing the codebase against the project rubric, fixing the `WorkoutForm` `Weight (kg)` label alignment, and updating documentation.
- **Affected files and features:**
  - `server/` (Express app, `User` and `Workout` schemas, auth and workout routes, password hashing, session/cookie handling, middleware, error handling, seed script).
  - `trainova/src/api.js`, `trainova/src/components/Loading.jsx`, `trainova/src/components/Icon.jsx`, `trainova/src/data/workoutOptions.js`, `trainova/src/components/Field.jsx`, `trainova/src/components/WorkoutForm.jsx`, `trainova/src/components/WorkoutCard.jsx`, `trainova/src/components/WorkoutPlanner.jsx`, `trainova/src/components/Navbar.jsx`.
  - `trainova/src/App.jsx`, `trainova/src/pages/WorkoutList.jsx`, `trainova/src/pages/Login.jsx`, `trainova/src/pages/Register.jsx`, `trainova/src/pages/About.jsx`, `trainova/src/i18n/translations.js`, `trainova/src/index.css`, `trainova/vite.config.js`.
  - Removed browser-only `trainova/src/data/localAuth.js` and `trainova/src/data/mockWorkouts.js`.
  - `render.yaml`, `README.md`, `submission-links.txt`, `.env.example` files, and this file.

The team reviewed, deployed, and tested the application end to end, and each member is responsible for understanding and explaining the parts they present.