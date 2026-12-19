const { pool } = require('../config/db');
async function databaseHealth() {
  const [rows] = await pool.query('SELECT 1 AS connected');
  return rows[0].connected === 1;
}
module.exports = { databaseHealth };
