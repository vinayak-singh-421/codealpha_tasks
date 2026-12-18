
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

// Load .env from the main Apnawa folder
dotenv.config({
  path: path.join(__dirname, '..', '..', '.env')
});

if (!process.env.DB_PASSWORD) {
  throw new Error(
    'MySQL password missing. Please check DB_PASSWORD in the root .env file.'
  );
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'minglemesh_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: 'Z',
  enableKeepAlive: true
});

module.exports = pool;
