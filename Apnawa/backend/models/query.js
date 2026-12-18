const db = require('../config/db');

/** Execute a parameterized MySQL statement and return its rows/result metadata. */
async function run(sql, values = []) {
  const [result] = await db.execute(sql, values);
  return result;
}

module.exports = { run };
