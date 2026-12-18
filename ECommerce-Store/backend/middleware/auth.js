const db = require('../config/db');

async function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ success: false, message: 'Please sign in to continue.' });
  }
  try {
    const [rows] = await db.execute('SELECT id, name, email, role, is_active FROM users WHERE id=? LIMIT 1', [req.session.user.id]);
    if (!rows.length || !rows[0].is_active) {
      req.session.destroy(() => {});
      return res.status(401).json({ success: false, message: 'This account is unavailable. Please contact the store administrator.' });
    }
    req.session.user = { id: rows[0].id, name: rows[0].name, email: rows[0].email, role: rows[0].role };
    next();
  } catch (error) {
    next(error);
  }
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Administrator access required.' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
