# Taskora — Project Management Tool

**Tagline:** Plan. Organize. Achieve.  
**Internship:** CodeAlpha — Task 3

Taskora is a responsive full-stack project and task management application. It includes a public landing page, session-based authentication, project workspaces, task tracking, a Kanban board, project membership, a deadline calendar, dashboard metrics and in-app notifications.

## Technology stack
- Frontend: HTML5, CSS3, Vanilla JavaScript, Fetch API
- Backend: Node.js, Express.js, REST APIs
- Database: MySQL 8+ (`mysql2`)
- Security: bcrypt, express-session, Helmet, express-rate-limit, express-validator, parameterized SQL

## Requirements
- Node.js 18 or newer and npm
- MySQL 8.0 or newer
- A modern browser

## Installation
1. Extract the ZIP and open the `Taskora` folder in VS Code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your local environment file:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
4. Open `.env` and set your MySQL host, port, username, password and a long random `SESSION_SECRET`. Do not share or commit `.env`.
5. Create the database and tables. From a terminal with MySQL on PATH:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   Alternatively, open `database/schema.sql` in MySQL Workbench and execute it.
6. Start Taskora:
   ```bash
   npm start
   ```
7. Open **http://localhost:3000**. The public landing page loads first.

## Windows one-click start
Double-click `start-taskora.bat`. The script checks Node.js and `.env`, installs dependencies when needed, then starts the server. You must have already installed/configured MySQL and imported `database/schema.sql`.

## Main pages
| Page | Purpose |
|---|---|
| `index.html` | Public product landing page |
| `register.html`, `login.html` | Account creation and login |
| `dashboard.html` | Live project/task metrics and recent activity |
| `projects.html` | Project search, filters and listing |
| `project-details.html` | Project information, tasks and membership |
| `create-project.html` | Create project |
| `tasks.html` | Task list, filters, editing and status changes |
| `create-task.html` | Create and assign a task |
| `calendar.html` | Monthly due-date calendar |
| `team.html` | Members shared across projects |
| `profile.html` | Update account profile |
| `settings.html` | Change password and account settings |

## Features
- User registration/login/logout with bcrypt password hashes and server-side sessions.
- Project CRUD, dates, priority, status and membership.
- Task CRUD, project linking, member assignment, due dates and status updates.
- Kanban board with drag-and-drop and accessible status selectors.
- Team directory based on actual project membership.
- Monthly calendar backed by database task deadlines.
- Dashboard statistics and progress computed from database rows.
- Search/filter by task or project name, status, priority, project and overdue state.
- In-app membership, assignment and status notifications.
- Responsive layouts and a light/dark theme preference.

## API overview
All APIs are prefixed with `/api`.
- `GET /health`
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET/PUT /profile`, `PUT /profile/password`
- `GET /dashboard`
- `GET/POST /projects`, `GET/PUT/DELETE /projects/:id`
- `POST/DELETE /projects/:id/members` and `/projects/:id/members/:userId`
- `GET/POST /tasks`, `PUT/DELETE /tasks/:id`, `PATCH /tasks/:id/status`
- `GET /calendar`, `GET /team`, `GET /notifications`
- `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`

## Testing
Run:
```bash
npm test
npm run check
```
The included automated tests check project metadata, required schema tables and the complete required page set. These are source/structure tests; they are not a substitute for a live MySQL integration test. Confirm the database connection in the terminal after starting the server and manually exercise the workflows in the browser.

## Security notes
- Passwords are hashed using bcrypt; plaintext passwords are never stored.
- SQL uses parameterized statements.
- Session cookies are HttpOnly and SameSite=Lax. Set `SESSION_COOKIE_SECURE=true` when serving over HTTPS.
- Configure a unique, long `SESSION_SECRET` and restrict database credentials.
- This project uses Express's in-memory session store for local development. For production, configure a persistent MySQL-backed session store, HTTPS, CSRF protection, email verification and operational monitoring before public deployment.
- Project membership is checked by the backend before reading or changing project/task data.

## Known limitations
- MySQL credentials and server are environment-specific; no credentials are included.
- Adding a member requires that person to have registered on Taskora; email invitations are not sent.
- The local Express session store is not suitable for multi-instance production deployment.
- Browser screenshots are not bundled unless explicitly captured in a browser-enabled environment.

## CodeAlpha Task 3 mapping
Taskora demonstrates a full-stack project management workflow with project/task creation and editing, status/priority management, team membership, a Kanban board, calendar, dashboard analytics, REST APIs, MySQL persistence and responsive UI. Before submission, configure MySQL locally, run the full manual checklist and capture your own screenshots.

## Folder structure
```text
Taskora/
├── backend/ (server, config, routes, middleware, utilities)
├── database/schema.sql
├── frontend/ (13 HTML pages, CSS, JavaScript, assets)
├── tests/
├── .env.example
├── package.json
├── start-taskora.bat
└── README.md
```
