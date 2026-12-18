# Internship Submission Guide

## CodeAlpha — Task 1: Simple E-Commerce Store
**Features to demonstrate:** home page, catalog, product details, search/category/sort, registration/login, cart, quantity updates, demo checkout and order history.

**Technology:** HTML5, CSS3, vanilla JavaScript, Fetch API, Node.js, Express, MySQL.

**GitHub checklist:**
- Push source code, `database/schema.sql`, `README.md`, `.env.example` and `.gitignore`.
- Do not upload `.env`, passwords or `node_modules`.
- Add genuine screenshots after running the app.
- Include the live demo URL only if actually deployed and verified.
- Explain that payment is simulated.

## Auspify Technologies — Task 4: E-Commerce Website
**Features to demonstrate:** complete customer flow, database-backed cart, transactional order placement, stock handling, order history, protected admin APIs and admin dashboard.

**Technology:** HTML/CSS/vanilla JS frontend, Express REST API, Node.js, MySQL, bcrypt sessions.

**GitHub checklist:**
- Include database schema and setup instructions.
- Demonstrate the customer role and separately the admin role.
- Explain first-admin creation through the documented SQL promotion step.
- Include genuine screenshots and test evidence.
- Clearly disclose features not wired into the admin UI and the simulated payment flow.

## How to present one project to both
For CodeAlpha, lead with the simple shopping journey and clean responsive interface. For Auspify, lead with backend architecture, MySQL relationships, authentication, inventory checks and order management. Keep one source repository, but tailor the README/submission note to each task. Neither submission guarantees acceptance.


## Before you submit
- Run `npm install` and `npm test` locally.
- Import `database/schema.sql` into your local MySQL server.
- Start with `npm run dev` and confirm `/api/health` reports `database: connected`.
- Test customer registration/login, search, cart quantity changes, demo order placement and order history.
- Test admin customer activation/deactivation; an inactive account should be blocked from protected APIs.
- Promote one test account to admin using the SQL in README, then test product/category/order management.
- Capture your own screenshots from the running app and add them to `screenshots/`.
- Push the project to your GitHub repository; do not commit `.env`, passwords, or `node_modules`.

The project ZIP has passed source syntax checks and automated unit tests in the build environment. MySQL-backed browser workflows still require verification on your computer with MySQL running; do not describe those as tested until you have tested them yourself.
