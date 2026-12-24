# Contribution summary

This summary is taken from `git log` on `main` up to commit `a7a69c25d3200c3947f15d073e203c7166bd2f6e`
(40 commits, 2026-11-07 to 2026-12-24). Commit messages are quoted as they appear in the history. Any commit
can be opened at `https://github.com/R4M1-06/trainova/commit/<hash>`.

| Student | Student ID | Git author name | Commits | Of which merges |
| --- | --- | --- | --- | --- |
| Rami M.Y Alghreeb | 2433727 | `R4M1-06` | 30 | 4 |
| Amal AlRaqab | 2431983 | `amal alraqab` | 7 | 1 |
| Obida Mohannad Khatib | 2440169 | `Obida Khatib` | 3 | 1 |

These counts reflect recorded Git authorship and can be checked with `git shortlog -sn HEAD`. The team credits
the three 2026-12-24 session commits listed under Obida below as his contributions; Git records `R4M1-06`
as their author and Copilot as co-author. The repository has one pull request, #1
(`about-page` into `main`), merged in commit `8cd1df2`.

## Rami M.Y Alghreeb (2433727)

**Milestone 1:** first version of the React app, workout planner, glass theme, English/Arabic interface, Render
route fallback, and submission documents.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `df04fa5` | 2026-11-07 | Add files via upload | First React + Vite app: list, login, register and About pages, routing, 15 mock records, Render configuration |
| `677c2b1` | 2026-11-18 | Updated the AI use md file | `AI-USE.md` |
| `a3e757c` | 2026-11-19 | Add workout planner to workout log | Weekly planner and exercise library |
| `d56cb47` | 2026-11-19 | Merge branch 'Jimiz' into main | Merge |
| `dd80b95` | 2026-11-19 | Add glass theme to Trainova | Glass theme, collapsible menu and logout dialog |
| `42ea325` | 2026-11-19 | Merge branch 'Jimiz' into main | Merge |
| `10f7b3f` | 2026-11-19 | Fix Render SPA route fallback | Moved `render.yaml` to the repository root |
| `4859148` | 2026-11-20 | Fix project issues and update dependencies | English/Arabic interface, automatic workout status, dependency updates |
| `814643c` | 2026-11-20 | Merge branch 'Jimiz' into main | Merge |
| `ec715f8` | 2026-11-20 | Add Trainova favicon | Favicon |
| `927cb3a` | 2026-11-29 | Update about section team heading | About page team heading, removed the technology list |
| `a15e633` | 2026-11-29 | Prepare project submission documentation | README, `AI-USE.md`, `submission-links.txt` |
| `8c04583` | 2026-11-30 | Add deployed site URL to submission docs | Deployed front-end URL |

**Milestone 2:** stronger authentication and API, email flows, server tests, fixes for the deployed app, and
deployment documentation.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `3f29703` | 2026-12-18 | Harden Trainova auth and API | Email verification, password reset, rate limits stored in MongoDB, pagination, filtering and sorting in the database, server tests, security headers |
| `a982a9e` | 2026-12-22 | Merge Jimiz into main | Merge |
| `eae4e77` | 2026-12-22 | Fix blank deployed app startup | Checks on the API responses at start-up |
| `58d21ec` | 2026-12-22 | Use same-origin API unless configured | Default API address |
| `8de23b3` | 2026-12-22 | Document deployed API and seed live demo data | Deployed API URLs in the documents |
| `c8ed49e` | 2026-12-22 | Record final submission commit | `submission-links.txt` |
| `4a2a712` | 2026-12-22 | Allow account creation without SMTP | Registration when email is not configured |
| `43ea2b1` | 2026-12-22 | Fix password reset without SMTP | Password reset when email is not configured |
| `d597d93` | 2026-12-22 | Add email reset and account password change | Change-password page and route |
| `4d573fd` | 2026-12-23 | Bound SMTP delivery and API requests | Time limits for email delivery and API requests |
| `b642e4f` | 2026-12-23 | Allow password reset setup requests | Email limit per IP address raised to 20 per hour |
| `ee8f55b` | 2026-12-23 | Relax reset setup address limiter | Email limit per email address raised to 20 per hour |
| `e23bcc5` | 2026-12-23 | Add Gmail Apps Script email relay | Email delivery through an HTTPS relay |
| `23a8795` | 2026-12-23 | Restore liquid glass on mobile | Glass effect on small screens |

## Amal AlRaqab (2431983)

**Milestone 1:** browser-based accounts, and adding, editing and deleting workouts.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `99cb92c` | 2026-11-18 | Save current project snapshot | Mock records loaded into React state, `.gitignore`, a study page about the workout card |
| `8ebf930` | 2026-11-18 | Add browser account registration, login and logout | Registration, login and logout in the browser |
| `524ab25` | 2026-11-18 | Add workout creation, editing and deletion | Workout form, edit and delete actions, documentation |
| `20b07bd` | 2026-11-18 | Merge aml into main | Merge |

**Milestone 2:** the Express/MongoDB back end and its connection to the React app.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `2d03dbe` | 2026-12-18 | Add Express/MongoDB backend and connect React client | `server/`: Mongoose models, session authentication, CRUD routes with owner checks, seed script. Client: API calls, loading and error states, redesigned cards and planner |
| `4c630ff` | 2026-12-22 | Align Weight field in WorkoutForm and update team contributions and AI-USE docs | Weight field label and hint, contribution and AI-use documents |
| `b2ca065` | 2026-12-24 | Fix workout list and password-change flows, update submission docs | Workout list and password-change fixes, submission documentation |

## Obida Mohannad Khatib (2440169)

**Milestone 1:** the About page in English and Arabic.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `1969605` | 2026-11-29 | Add About page, translate it to Arabic and update styles | About page with feature list and team section, Arabic text, styles |
| `8cd1df2` | 2026-11-29 | Merge pull request #1 from R4M1-06/about-page | Merged pull request #1 |

**Milestone 2:** form attributes on the list page.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `556b0ba` | 2026-12-21 | Add id and name attributes to workout filter controls | `id` and `name` attributes on the search, filter and sort controls |

**Additional Milestone 2 work credited to Obida (2026-12-24):** the following session commits added personal
workout ownership and Arabic search improvements, then polished the planner layout, background, loading copy,
and disclosure animations.

| Commit | Date | Message | What it changed |
| --- | --- | --- | --- |
| `5af7a38` | 2026-12-24 | Add personal workouts and Arabic search | Personal copies of sample workouts, owner-only edit/delete controls, client usernames, Arabic search |
| `348dfc0` | 2026-12-24 | Compact workout planner and pin background | Compact collapsible planner and viewport-fixed background |
| `a7a69c2` | 2026-12-24 | Polish loading copy and disclosure animations | Friendly English/Arabic loading copy, animated planner/library disclosures with reduced-motion support |

## Work that Git does not show

Setting up MongoDB Atlas and the Render services leaves no commits. The team's description of that work is in the
Contributions section of [README.md](README.md). AI assistance is declared in [AI-USE.md](AI-USE.md).
