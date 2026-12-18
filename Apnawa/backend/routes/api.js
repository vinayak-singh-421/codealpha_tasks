const router = require('express').Router();
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const fsp = require('fs/promises');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const c = require('../controllers/apiController');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const allowedTypes = {
  'image/jpeg': '.jpg', 'image/png': '.png',
  'image/webp': '.webp', 'image/gif': '.gif'
};
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${crypto.randomBytes(18).toString('hex')}${allowedTypes[file.mimetype] || '.img'}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!allowedTypes[file.mimetype]) { const error = new Error('Only JPG, PNG, WEBP and GIF images are allowed.'); error.status = 400; return cb(error); }
    cb(null, true);
  }
});
const verifyImageSignature = async (req, res, next) => {
  if (!req.file) return next();
  let handle;
  try {
    handle = await fsp.open(req.file.path, 'r');
    const header = Buffer.alloc(12);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    const bytes = header.subarray(0, bytesRead);
    const type = req.file.mimetype;
    const valid = type === 'image/jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : type === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      : type === 'image/gif' ? bytes.subarray(0, 3).toString() === 'GIF'
      : type === 'image/webp' ? bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP'
      : false;
    await handle.close();
    handle = null;
    if (!valid) {
      await fsp.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, message: 'The uploaded file is not a valid supported image.' });
    }
    return next();
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    await fsp.unlink(req.file.path).catch(() => {});
    return next(error);
  }
};
const wrap = fn => asyncHandler(fn);
const registrationValidation = [
  body('fullName').trim().isLength({ min: 1, max: 100 }),
  body('username').trim().matches(/^[a-zA-Z0-9_]{3,30}$/),
  body('email').trim().isEmail().isLength({ max: 190 }),
  body('password').isLength({ min: 8, max: 72 })
];
const profileValidation = [
  body('full_name').trim().isLength({ min: 1, max: 100 }),
  body('bio').optional().isString().isLength({ max: 300 })
];
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Please check the submitted fields.', errors: errors.array() });
  next();
};

router.get('/health', asyncHandler(async (_req, res) => {
  const db = require('../config/db');
  await db.query('SELECT 1');
  res.json({ success: true, app: 'Apnawa', database: 'connected' });
}));
router.post('/auth/register', registrationValidation, checkValidation, wrap(c.register));
router.post('/auth/login', wrap(c.login));
router.post('/auth/logout', wrap(c.logout));
router.get('/auth/me', auth, wrap(c.me));
router.get('/users/:id', wrap(c.profile));
router.put('/users/me', auth, profileValidation, checkValidation, wrap(c.updateProfile));
router.post('/users/me/avatar', auth, upload.single('image'), verifyImageSignature, wrap(c.avatar));
router.get('/users/:id/followers', wrap(c.followers));
router.get('/users/:id/following', wrap(c.following));
router.post('/users/:id/follow', auth, wrap(c.follow));
router.get('/posts', auth, wrap(c.feed));
router.post('/posts', auth, upload.single('image'), verifyImageSignature, wrap(c.createPost));
router.put('/posts/:id', auth, wrap(c.updatePost));
router.delete('/posts/:id', auth, wrap(c.deletePost));
router.post('/posts/:id/like', auth, wrap(c.like));
router.get('/posts/:id/comments', wrap(c.comments));
router.post('/posts/:id/comments', auth, wrap(c.addComment));
router.delete('/comments/:id', auth, wrap(c.deleteComment));
router.get('/search', auth, wrap(c.search));
router.get('/notifications', auth, wrap(c.notifications));
router.patch('/notifications/:id/read', auth, wrap(c.markRead));
router.patch('/notifications/read-all', auth, wrap(c.markAllRead));
module.exports = router;
