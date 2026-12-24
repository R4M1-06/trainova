# AI Use Disclosure

The Trainova team used AI tools as development assistants alongside our own planning, feature selection, configuration, testing, and deployment work. The team defined the project requirements, set up MongoDB Atlas and Render hosting, verified behavior in the live browser, and remains responsible for reviewing, understanding, and explaining the submitted code.

## Milestone 1

- **Tool(s) used:** Claude, GitHub Copilot, and OpenAI Codex.
- **What it helped with (purpose):** Brainstorming, project scaffolding, code explanations, debugging, implementing and editing front-end features, documentation, and occasional Git/GitHub workflow help. Because AI assistance contributed to implementation and problem-solving in addition to review and debugging, the team discloses it here rather than describing it as limited to minor syntax completion.
- **Affected files and features:**
  - *Starter project:* the initial React/Vite structure, routing, styles, mock records, and pages in `trainova/` were AI-assisted.
  - *OpenAI Codex:* browser-only registration, login, logout, and route protection (`App.jsx`, `Login.jsx`, `Register.jsx`, `Navbar.jsx`, `localAuth.js`); adding, editing, and deleting workouts with validation and feedback (`WorkoutList.jsx`, `WorkoutForm.jsx`, `WorkoutCard.jsx`); shared fields, responsive CSS, and documentation.
  - *GitHub Copilot:* recorded as co-author on 11 Milestone 1 commits, which cover the workout planner (`WorkoutPlanner.jsx`, `planner.js`), the glass theme, menu, and logout dialog (`index.css`, `Navbar.jsx`), the English/Arabic interface (`LanguageContext.jsx`, `LanguageToggle.jsx`, `translations.js`), dependency updates, the Render route fallback (`render.yaml`), the favicon and background images, the About page heading, and submission documents.
- **What we wrote, changed or debugged ourselves:** We chose the workout-tracking idea and the features, and decided how they should behave: login as the entry page, browser-only demo accounts, and adding, editing, and deleting workouts while keeping the existing design, filters, and sorting. We also did the configuration, browser testing, and Render deployment.
- **How we checked that we understand the code we submit:** We checked the behavior of the pages in the browser. Each member is responsible for reviewing the code and being able to explain the parts they present.

## Milestone 2

- **Tool(s) used:** Claude (Claude Code, Anthropic), GitHub Copilot, and Gemini (Antigravity).
- **What it helped with (purpose):**
  - *Claude Code:* Assisting with building and connecting the Milestone 2 Express/MongoDB back end to the React front end, covering the API routes, Mongoose schemas, session authentication, server-side ownership checks, security middleware, Render configuration, UI redesigns for workout cards and planner, local testing against an in-memory MongoDB database, and documentation drafts. Before submission it also reviewed the repository against the project description, fixed the "Try again" button, the workout list refresh after leaving the page, the sign-out after a password change, and two layout overflows on small screens, and drafted `contribution-summary.md` and the final updates to `README.md` and this file.
  - *GitHub Copilot:* Recorded as co-author on all 14 Milestone 2 commits by `R4M1-06`, which cover hardening authentication and the API (email verification, password reset and change, rate limits, pagination and filtering in the database, security headers), the server tests, start-up fixes for the deployed client, the email relay and timeouts, mobile styling, and deployment documentation.
  - *Gemini (Antigravity):* Assisting with syncing and pushing Milestone 2 changes to GitHub, guiding MongoDB Atlas and Render deployment, troubleshooting build and CORS configuration (`CLIENT_ORIGIN`), reviewing the codebase against the project rubric, fixing the `WorkoutForm` `Weight (kg)` label alignment, and updating documentation.
- **Affected files and features:**
  - `server/` (Express app, `User` and `Workout` schemas, auth and workout routes, password hashing, session/cookie handling, middleware, rate-limit store, email delivery, error handling, seed script, and the tests in `server/test/`).
  - `trainova/src/api.js`, `trainova/src/components/Loading.jsx`, `trainova/src/components/Icon.jsx`, `trainova/src/data/workoutOptions.js`, `trainova/src/components/Field.jsx`, `trainova/src/components/WorkoutForm.jsx`, `trainova/src/components/WorkoutCard.jsx`, `trainova/src/components/WorkoutPlanner.jsx`, `trainova/src/components/Navbar.jsx`.
  - `trainova/src/App.jsx`, `trainova/src/pages/WorkoutList.jsx`, `trainova/src/pages/Login.jsx`, `trainova/src/pages/Register.jsx`, `trainova/src/pages/VerifyEmail.jsx`, `trainova/src/pages/ForgotPassword.jsx`, `trainova/src/pages/ResetPassword.jsx`, `trainova/src/pages/ChangePassword.jsx`, `trainova/src/pages/About.jsx`, `trainova/src/i18n/translations.js`, `trainova/src/index.css`, `trainova/vite.config.js`.
  - Removed browser-only `trainova/src/data/localAuth.js` and `trainova/src/data/mockWorkouts.js`.
  - `render.yaml`, `.gitignore`, `README.md`, `contribution-summary.md`, `submission-links.txt`, `.env.example` files, and this file.
- **What we wrote, changed or debugged ourselves:** We defined the requirements, chose the features, set up MongoDB Atlas and the Render services with the guidance listed above, configured the environment variables, and tested the deployed application in the browser.
- **How we checked that we understand the code we submit:** The team reviewed, deployed, and tested the application end to end, and each member is responsible for understanding and explaining the parts they present.

## Team declaration

We remain responsible for the correctness, security, and understanding of all submitted work. We can explain and modify the submitted code.
