# Apnawa — Local Verification Report

Verification performed in the available build environment on 16 December 2026.

## Passed

- Node.js runtime detected: v22.16.0.
- npm runtime detected: 10.9.2.
- `node --check` passed for the Express server, API controller, API routes, validators and browser JavaScript.
- `npm run check` passed.
- `npm test` passed: 6 tests, 0 failures. Tests cover username/email/registration validation, profile validation, post validation, comment validation and positive numeric IDs.
- ZIP integrity and required project-file checks are performed during packaging.

## Not verified in this environment

- `npm install` did not complete before the execution timeout; no `node_modules` or generated `package-lock.json` is bundled.
- MySQL client/server is not installed or available in this environment. Database import, `/api/health`, real registration/login, database writes, uploads, likes/comments/follows and notifications could not be end-to-end tested here.
- No browser automation runtime was available; screenshots are not claimed or fabricated.

## Before local demonstration

1. Install Node.js 18+ and MySQL 8+.
2. Run `npm install` from the project root.
3. Copy `.env.example` to `.env` and configure a private session secret and MySQL credentials.
4. Import `database/schema.sql`.
5. Run `npm test` and `npm run check`.
6. Run `npm start`, open `http://localhost:3000`, and test the full user journey with at least two accounts.

This report distinguishes source-level tests from database/browser integration tests. It does not claim that unrun tests passed.
