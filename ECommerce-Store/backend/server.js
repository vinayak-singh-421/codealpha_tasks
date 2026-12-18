require('dotenv').config();

const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const db = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === '1');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

const isProduction = process.env.NODE_ENV === 'production';
if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
}

const sessionOptions = {
  host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ecommerce_store', createDatabaseTable: true,
  clearExpired: true, checkExpirationInterval: 15 * 60 * 1000, expiration: 24 * 60 * 60 * 1000
};
const sessionStore = new MySQLStore(sessionOptions);
app.use(session({
  name: 'sid', secret: process.env.SESSION_SECRET || 'local-development-secret-change-before-deployment-2026',
  resave: false, saveUninitialized: false, store: sessionStore,
  cookie: { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 24 * 60 * 60 * 1000 }
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' }
});
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api', require('./routes/catalog'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/admin', require('./routes/admin'));
app.get('/api/health', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ success: true, status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ success: false, status: 'degraded', database: 'unavailable' }); }
});
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
if (require.main === module) app.listen(port, () => console.log(`NOVA Store running at http://localhost:${port}`));
module.exports = app;
