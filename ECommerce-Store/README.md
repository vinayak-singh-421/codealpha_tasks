# NOVA Store — Full-Stack E-Commerce Internship Project

A responsive e-commerce application built with HTML, CSS, vanilla JavaScript, Node.js, Express and MySQL. It includes customer accounts, catalog search/filtering, a database-backed cart, demo checkout, order history and an admin area.

## Features
- Customer registration/login with bcrypt password hashing and server-side sessions.
- Product catalog, product details, category/search/sort and pagination.
- MySQL-backed cart with quantity and stock checks plus a live navigation cart count.
- Transactional order placement, stock deduction and customer-owned order access.
- Customer profile and order history.
- Admin dashboard, product create/edit/delete, category create/edit/delete, order detail/status management and customer activation/deactivation controls.
- Responsive storefront and admin layouts; JSON REST API.
- Demo checkout only: no real payment gateway or card collection.

## Stack
HTML5, CSS3, vanilla JavaScript, Fetch API, Node.js, Express, MySQL, mysql2, bcryptjs, express-session, express-mysql-session, Helmet, express-rate-limit and dotenv.

## Prerequisites
- Node.js 18+ and npm
- MySQL 8+
- A terminal and browser

## Setup
1. Create a MySQL user/database or use a local development MySQL account.
2. Start the MySQL service, then import the schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. Install packages from the project root:
   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env` and set database credentials and a long random `SESSION_SECRET`. On Windows PowerShell use `Copy-Item .env.example .env`.
5. Start the server:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:3000`.

The Express server serves the frontend and API from the same origin. Check `http://localhost:3000/api/health` for API/database health.

## Create the first admin safely
There is intentionally no public admin signup endpoint. Register a normal account through the website, then promote it directly in MySQL using the exact email you registered:
```sql
UPDATE users SET role='admin' WHERE email='your-admin-email@example.com';
```
Sign out and sign back in. Do not share admin credentials or expose this SQL operation in a public interface.

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create customer account |
| POST | `/api/auth/login` / `/logout` | Login/logout |
| GET | `/api/auth/me` | Current session |
| GET | `/api/products`, `/api/products/:id` | Catalog and details |
| GET | `/api/categories` | Categories |
| GET/POST | `/api/cart` | Read/add cart item |
| PATCH/DELETE | `/api/cart/:id` | Change/remove cart item |
| POST | `/api/orders` | Place order |
| GET | `/api/orders`, `/api/orders/:id` | Own order history/details |
| GET/PATCH | `/api/profile` | Read/update profile |
| GET | `/api/admin/dashboard` | Admin metrics |
| GET/POST/PUT/DELETE | `/api/admin/products` | Admin product operations |
| GET | `/api/admin/orders/:id` | Admin order detail and items |
| PATCH | `/api/admin/orders/:id/status` | Admin order status update |
| GET | `/api/admin/orders` | Admin order listing |
| GET | `/api/admin/users` | Customer listing |
| PATCH | `/api/admin/users/:id/status` | Activate/deactivate a customer account |
| GET/POST/PUT/DELETE | `/api/admin/categories` | Category management |

All admin endpoints require an authenticated admin session. Prices/totals are derived from database product records during checkout. Order creation uses a database transaction.

## Testing
- Run `npm test` for the automated validation test suite (6 tests).
- Run `node --check` against the JavaScript files if you edit source files.
- Run `npm run dev`, then check the health endpoint and manually complete customer/admin flows.
- MySQL-dependent integration/browser testing must be performed in an environment with MySQL running. This delivery environment did not have a configured MySQL server or browser automation, so those flows are **not claimed as executed**.

## Screenshots
Place genuine screenshots in `screenshots/` after running the application locally. No fabricated screenshots are included.

## Security notes and limitations
- Passwords are hashed with bcryptjs; SQL uses parameterized statements; sessions are server-side and stored in MySQL; account activation is checked on protected requests; admin/customer APIs are separated; Helmet and authentication rate limiting are enabled.
- Configure HTTPS and `NODE_ENV=production` behind a trusted reverse proxy before deployment. Use a strong secret and least-privilege database user.
- CORS is not opened broadly; frontend/API are same-origin. If deploying separately, configure an explicit origin and credentials policy.
- Product image management currently accepts a validated HTTP(S) image URL; binary upload/storage is not included.
- Product editing uses simple browser prompts in the admin interface; a richer edit form can be added later. Admin order details currently open in a readable browser alert.
- The checkout is a simulated COD-style flow, not a payment processor.
- Reviews/ratings, address book, email notifications, password reset and production deployment are future improvements.

## Internship task mapping
### CodeAlpha — Task 1: Simple E-Commerce Store
Show the storefront, product browsing, search/filtering, cart and demo checkout. Include backend/database and account workflows as extensions. Submit the repository URL, README and genuine screenshots.

### Auspify Technologies — Task 4: E-Commerce Website
Present the full-stack architecture, customer authentication, MySQL catalog/cart/orders, admin dashboard and stock-aware transactional checkout. Submit the repository URL, setup instructions, API overview and genuine screenshots.

The same repository can be described with a concise feature emphasis for CodeAlpha and a full-stack emphasis for Auspify. Acceptance is determined by each organization.

## Folder structure
See the source tree. Main areas: `frontend/`, `backend/`, `database/`, `screenshots/`.


## Windows quick start (VS Code)
1. Extract the ZIP and open the `ecommerce-store` folder in VS Code.
2. Install Node.js LTS and MySQL 8+, then restart VS Code.
3. In MySQL Workbench, open and execute `database/schema.sql` (or run `mysql -u root -p < database/schema.sql` from a terminal).
4. In the VS Code terminal run `Copy-Item .env.example .env` and edit `.env` with your MySQL password.
5. Run `npm install`, then `npm test`, then `npm run dev`.
6. Open `http://localhost:3000`; check `http://localhost:3000/api/health` for database connectivity.

If `npm install` fails, confirm internet access and Node/npm installation, then retry. The ZIP intentionally excludes `node_modules`; dependencies are restored by `npm install`.

### Existing database from an earlier ZIP
If you imported an earlier version of this project before the `is_active` account flag was added, run this once in MySQL Workbench before starting the updated server: `ALTER TABLE users ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;`. Skip this migration on a fresh database or if the column already exists.
