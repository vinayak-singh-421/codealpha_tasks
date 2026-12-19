
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'taskora_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,

  // Local development only
  allowPublicKeyRetrieval: true
});

async function checkDatabase() {
  const c = await pool.getConnection();
  try {
    await c.query('SELECT 1');
  } finally {
    c.release();
  }
}

module.exports = { pool, checkDatabase };
