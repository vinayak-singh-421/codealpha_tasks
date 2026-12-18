const path = require('path');
const fs = require('fs');

// Load .env from the Apnawa root folder
require('dotenv').config({
  path: path.join(__dirname, '..', '.env')
});

const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('./config/db');

const app = express();

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const isProduction = process.env.NODE_ENV === 'production';

const sessionSecret =
  process.env.SESSION_SECRET ||
  (!isProduction ? 'local-development-secret-change-before-deployment' : null);

if (!sessionSecret) {
  throw new Error('SESSION_SECRET must be configured in production.');
}

if (isProduction) app.set('trust proxy', 1);

app.disable('x-powered-by');

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-site' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null
    }
  }
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use(session({
  name: 'apnawa.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again in 15 minutes.'
  }
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

app.use('/uploads', express.static(uploadDir, {
  fallthrough: false,
  maxAge: isProduction ? '1d' : 0
}));

app.use('/api', require('./routes/api'));

app.use(express.static(path.join(__dirname, '..', 'frontend'), {
  extensions: ['html']
}));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.use((err, _req, res, _next) => {
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);

  if (status >= 500) console.error(err);

  const message = status >= 500
    ? 'An unexpected server error occurred.'
    : err.message;

  res.status(status).json({
    success: false,
    message: message || 'Request failed.'
  });
});

const port = Number(process.env.PORT || 3000);

if (require.main === module) {
  const server = app.listen(port, () => {
    console.log(`Apnawa is running at http://localhost:${port}`);
  });

  const shutdown = signal => {
    console.log(`${signal} received. Shutting down Apnawa...`);
    server.close(async () => {
      await db.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

module.exports = app;
