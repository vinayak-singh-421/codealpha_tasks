const { databaseHealth } = require('../models/healthModel');
async function health(req, res, next) {
  try {
    const connected = await databaseHealth();
    res.json({ status: 'ok', app: 'Taskora', database: connected ? 'connected' : 'unavailable' });
  } catch (error) {
    res.status(503).json({ status: 'degraded', app: 'Taskora', database: 'unavailable' });
  }
}
module.exports = { health };
