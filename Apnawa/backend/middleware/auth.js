module.exports = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ success: false, message: 'Please log in to continue.' });
  }
  req.user = req.session.user;
  next();
};
