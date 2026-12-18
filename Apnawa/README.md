# Apnawa — Apna Log. Apni Duniya.

Apnawa is a responsive full-stack social networking website created for **CodeAlpha Full Stack Development Internship — Task 2: Social Media Platform**. The product uses a simple, explainable stack: HTML5, CSS3 and vanilla JavaScript; Node.js and Express REST APIs; and MySQL for persistent data.

## Features

- Public landing page with product introduction and feature overview.
- Account registration, login and logout using bcrypt password hashes and server-side sessions.
- Protected social pages and authenticated REST endpoints.
- User profiles, profile editing, bio and profile-photo upload.
- Create, edit and delete text/image posts; newest-first feed.
- Like/unlike posts, view/add comments and delete your own comments.
- Follow/unfollow users; followers and following lists; duplicate/self-follow prevention.
- Search people and post content using MySQL.
- In-app follow, like and comment notifications; mark one or all as read.
- Responsive dark navy and blue-purple interface with mobile layout, loading, empty and toast states.
- MySQL relational schema with six required tables, foreign keys, unique constraints and indexes.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js, REST APIs |
| Database | MySQL 8+ and mysql2 |
| Security | bcrypt, express-session, express-validator package, Helmet, express-rate-limit, parameterized SQL, Multer upload limits |
| Configuration | dotenv |

No React, Angular, Vue, Next.js, Bootstrap or Tailwind CSS is used.

## Prerequisites

- Node.js 18 or newer and npm.
- MySQL Server 8.0 or a compatible MySQL server.
- A terminal and a browser.

## Installation (Windows PowerShell)

1. Extract the ZIP and open the `Apnawa` folder in VS Code.
2. Install packages:
   ```powershell
   npm install
   ```
3. Create your local environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Edit `.env` and set your MySQL username/password and a long random `SESSION_SECRET`.
5. Import the database schema (from the project root):
   ```powershell
   Get-Content .\database\schema.sql | mysql -u root -p
   ```
   Enter the MySQL password when prompted. The schema creates `minglemesh_db` and the six required tables.
6. Start the app:
   ```powershell
   npm start
   ```
7. Visit **http://localhost:3000**.

For automatic restart while developing:
```powershell
npm run dev
```

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Express port (default 3000) |
| `NODE_ENV` | `development` or `production` |
| `SESSION_SECRET` | Secret used to sign the session cookie; set a strong private value |
| `DB_HOST` | MySQL host |
| `DB_PORT` | MySQL port (default 3306) |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | Database name (default `minglemesh_db`) |

Never commit `.env`, passwords or real credentials. `.env.example` contains placeholders only.

## REST API overview

All endpoints are prefixed with `/api` and return JSON with a `success` field.

| Area | Endpoints |
|---|---|
| Health | `GET /health` (checks MySQL connectivity) |
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Users | `GET /users/:id`, `PUT /users/me`, `POST /users/me/avatar` |
| Follow | `POST /users/:id/follow`, `GET /users/:id/followers`, `GET /users/:id/following` |
| Posts | `GET /posts`, `POST /posts`, `PUT /posts/:id`, `DELETE /posts/:id` |
| Likes/comments | `POST /posts/:id/like`, `GET/POST /posts/:id/comments`, `DELETE /comments/:id` |
| Search | `GET /search?q=term` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |

## Project structure

```text
Apnawa/
├── frontend/
│   ├── index.html, login.html, register.html, feed.html
│   ├── profile.html, edit-profile.html, search.html
│   ├── notifications.html, followers.html, following.html
│   ├── css/                 # Main and responsive styles
│   ├── js/                  # Vanilla JavaScript UI and API calls
│   └── assets/images/       # Static image assets
├── backend/
│   ├── config/              # MySQL connection pool
│   ├── controllers/         # REST request handlers
│   ├── middleware/          # Authentication middleware
│   ├── models/              # Parameterized MySQL query layer
│   ├── routes/              # API routes and upload configuration
│   ├── utils/               # Async wrapper and input validators
│   └── server.js
├── database/schema.sql
├── uploads/                 # Runtime user uploads (not committed)
├── screenshots/             # Genuine screenshots only, if captured
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Tests and checks

Run:
```powershell
npm test
npm run check
```

The included automated tests exercise shared input-validation functions. The `/api/health` endpoint checks the database connection after the server starts. Full workflow testing (registration, sessions, MySQL writes, uploads and notifications) requires dependencies installed and a working local MySQL server.

## Security notes and limitations

- Passwords are hashed with bcrypt; parameterized SQL is used for database operations.
- Authenticated routes check the session; post/comment mutations enforce ownership.
- Sessions use HTTP-only, same-site cookies. The default Express MemoryStore is suitable only for local development; configure a persistent session store before production deployment.
- Helmet security headers and authentication rate limits are enabled.
- Uploads are limited to 5 MB, checked against accepted image MIME types and basic file signatures. For public production use, add file-signature inspection, malware scanning and external object storage.
- Add CSRF protection, email verification, password reset, moderation/reporting, pagination, persistent session storage and production deployment monitoring before launching publicly.
- Live messaging and real-time push notifications are not part of this internship scope.
- The project requires MySQL; it does not silently substitute mock data or SQLite.
- No browser screenshots are claimed in this archive because a real browser capture environment was not available during packaging.

## CodeAlpha Task 2 mapping

| Internship requirement | Project area |
|---|---|
| Authentication | Register/login/logout, bcrypt and sessions |
| User profiles | View/edit profile and avatar upload |
| Posts | Create/edit/delete posts and image upload |
| Engagement | Likes, comments and activity notifications |
| Social graph | Follow/unfollow and relationship lists |
| Search | MySQL user and post search |
| Database | Six relational MySQL tables and constraints |
| Responsive UI | Desktop, tablet and mobile CSS |

## GitHub upload

Create an empty GitHub repository and run these commands from the project root:
```powershell
git init
git add .
git status
git commit -m "Build Apnawa social media platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Apnawa.git
git push -u origin main
```
Replace the remote URL with your repository URL. Check `git status` and confirm `.env` is not staged before committing.
