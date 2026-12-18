const bcrypt = require('bcrypt');
const { run } = require('../models/query');
const {
  normalizeEmail, validateRegistration, validateProfile, validatePost,
  validateComment, positiveId
} = require('../utils/validators');

const ok = (res, data = {}, status = 200) => res.status(status).json({ success: true, ...data });
const fail = (res, message, status = 400) => res.status(status).json({ success: false, message });
const publicUserColumns = 'id, full_name, username, bio, profile_image, created_at';

exports.register = async (req, res) => {
  const error = validateRegistration(req.body);
  if (error) return fail(res, error);
  const fullName = req.body.fullName.trim();
  const username = req.body.username.trim();
  const email = normalizeEmail(req.body.email);
  try {
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const result = await run(
      'INSERT INTO users (full_name, username, email, password_hash) VALUES (?, ?, ?, ?)',
      [fullName, username, email, passwordHash]
    );
    await new Promise((resolve, reject) => req.session.regenerate(err => err ? reject(err) : resolve()));
    req.session.user = { id: result.insertId, full_name: fullName, username };
    return ok(res, { message: 'Welcome to Apnawa!', user: req.session.user }, 201);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return fail(res, 'That email or username is already registered.', 409);
    throw error;
  }
};

exports.login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || '');
  if (!email || !password) return fail(res, 'Email and password are required.');
  const rows = await run(
    'SELECT id, full_name, username, password_hash FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
    return fail(res, 'Invalid email or password.', 401);
  }
  const user = rows[0];
  await new Promise((resolve, reject) => req.session.regenerate(err => err ? reject(err) : resolve()));
  req.session.user = { id: user.id, full_name: user.full_name, username: user.username };
  return ok(res, { message: 'Welcome back!', user: req.session.user });
};

exports.logout = (req, res, next) => {
  if (!req.session) return ok(res, { message: 'You are logged out.' });
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('apnawa.sid');
    return ok(res, { message: 'Logged out successfully.' });
  });
};
exports.me = (req, res) => ok(res, { user: req.user });

exports.profile = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid user ID.');
  const users = await run(`
    SELECT u.id, u.full_name, u.username, u.bio, u.profile_image, u.created_at,
      (SELECT COUNT(*) FROM followers f WHERE f.following_id = u.id) AS followers_count,
      (SELECT COUNT(*) FROM followers f WHERE f.follower_id = u.id) AS following_count,
      (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS posts_count
    FROM users u WHERE u.id = ? LIMIT 1`, [id]);
  if (!users.length) return fail(res, 'User not found.', 404);
  const viewerId = req.session.user?.id || 0;
  const relation = viewerId ? await run(
    'SELECT 1 FROM followers WHERE follower_id = ? AND following_id = ? LIMIT 1', [viewerId, id]
  ) : [];
  const posts = await run(`
    SELECT p.id, p.user_id, p.content, p.image_path, p.created_at, p.updated_at,
      u.username, u.full_name, u.profile_image,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count,
      EXISTS(SELECT 1 FROM likes l2 WHERE l2.post_id = p.id AND l2.user_id = ?) AS liked
    FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.user_id = ? ORDER BY p.created_at DESC LIMIT 100`, [viewerId, id]);
  return ok(res, { profile: users[0], following: relation.length > 0, posts });
};

exports.updateProfile = async (req, res) => {
  const error = validateProfile(req.body);
  if (error) return fail(res, error);
  const fullName = req.body.full_name.trim();
  const bio = String(req.body.bio || '').trim();
  await run('UPDATE users SET full_name = ?, bio = ? WHERE id = ?', [fullName, bio, req.user.id]);
  req.session.user.full_name = fullName;
  return ok(res, { message: 'Profile updated successfully.' });
};

exports.avatar = async (req, res) => {
  if (!req.file) return fail(res, 'Choose a JPG, PNG, WEBP or GIF image up to 5 MB.');
  const image = `/uploads/${req.file.filename}`;
  await run('UPDATE users SET profile_image = ? WHERE id = ?', [image, req.user.id]);
  return ok(res, { image, message: 'Profile photo updated.' });
};

exports.feed = async (req, res) => {
  const posts = await run(`
    SELECT p.id, p.user_id, p.content, p.image_path, p.created_at, p.updated_at,
      u.username, u.full_name, u.profile_image,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count,
      EXISTS(SELECT 1 FROM likes l2 WHERE l2.post_id = p.id AND l2.user_id = ?) AS liked
    FROM posts p JOIN users u ON u.id = p.user_id
    ORDER BY p.created_at DESC LIMIT 100`, [req.user.id]);
  return ok(res, { posts });
};

exports.createPost = async (req, res) => {
  const content = String(req.body.content || '').trim();
  const error = validatePost(content, Boolean(req.file));
  if (error) return fail(res, error);
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
  const result = await run('INSERT INTO posts (user_id, content, image_path) VALUES (?, ?, ?)', [req.user.id, content, imagePath]);
  return ok(res, { message: 'Your post is live!', id: result.insertId }, 201);
};

exports.updatePost = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid post ID.');
  const content = String(req.body.content || '').trim();
  if (!content || content.length > 5000) return fail(res, 'Post text must contain 1–5,000 characters.');
  const result = await run('UPDATE posts SET content = ? WHERE id = ? AND user_id = ?', [content, id, req.user.id]);
  if (!result.affectedRows) return fail(res, 'Post not found or you cannot edit it.', 404);
  return ok(res, { message: 'Post updated.' });
};

exports.deletePost = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid post ID.');
  const result = await run('DELETE FROM posts WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!result.affectedRows) return fail(res, 'Post not found or you cannot delete it.', 404);
  return ok(res, { message: 'Post deleted.' });
};

exports.like = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid post ID.');
  const posts = await run('SELECT user_id FROM posts WHERE id = ? LIMIT 1', [id]);
  if (!posts.length) return fail(res, 'Post not found.', 404);
  const existing = await run('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ? LIMIT 1', [id, req.user.id]);
  if (existing.length) {
    await run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [id, req.user.id]);
    return ok(res, { liked: false });
  }
  await run('INSERT IGNORE INTO likes (post_id, user_id) VALUES (?, ?)', [id, req.user.id]);
  if (Number(posts[0].user_id) !== Number(req.user.id)) {
    await run('INSERT INTO notifications (recipient_id, actor_id, type, post_id) VALUES (?, ?, \'like\', ?)', [posts[0].user_id, req.user.id, id]);
  }
  return ok(res, { liked: true });
};

exports.comments = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid post ID.');
  const comments = await run(`
    SELECT c.id, c.post_id, c.user_id, c.content, c.created_at,
      u.username, u.full_name, u.profile_image
    FROM comments c JOIN users u ON u.id = c.user_id
    WHERE c.post_id = ? ORDER BY c.created_at ASC`, [id]);
  return ok(res, { comments });
};

exports.addComment = async (req, res) => {
  const postId = positiveId(req.params.id);
  if (!postId) return fail(res, 'Invalid post ID.');
  const content = String(req.body.content || '').trim();
  const error = validateComment(content);
  if (error) return fail(res, error);
  const posts = await run('SELECT user_id FROM posts WHERE id = ? LIMIT 1', [postId]);
  if (!posts.length) return fail(res, 'Post not found.', 404);
  const result = await run('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', [postId, req.user.id, content]);
  if (Number(posts[0].user_id) !== Number(req.user.id)) {
    await run('INSERT INTO notifications (recipient_id, actor_id, type, post_id) VALUES (?, ?, \'comment\', ?)', [posts[0].user_id, req.user.id, postId]);
  }
  return ok(res, { id: result.insertId, message: 'Comment added.' }, 201);
};

exports.deleteComment = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid comment ID.');
  const result = await run('DELETE FROM comments WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!result.affectedRows) return fail(res, 'Comment not found or you cannot delete it.', 404);
  return ok(res, { message: 'Comment deleted.' });
};

exports.follow = async (req, res) => {
  const targetId = positiveId(req.params.id);
  if (!targetId) return fail(res, 'Invalid user ID.');
  if (targetId === Number(req.user.id)) return fail(res, 'You cannot follow yourself.');
  const users = await run('SELECT id FROM users WHERE id = ? LIMIT 1', [targetId]);
  if (!users.length) return fail(res, 'User not found.', 404);
  const existing = await run('SELECT 1 FROM followers WHERE follower_id = ? AND following_id = ? LIMIT 1', [req.user.id, targetId]);
  if (existing.length) {
    await run('DELETE FROM followers WHERE follower_id = ? AND following_id = ?', [req.user.id, targetId]);
    return ok(res, { following: false });
  }
  await run('INSERT IGNORE INTO followers (follower_id, following_id) VALUES (?, ?)', [req.user.id, targetId]);
  await run('INSERT INTO notifications (recipient_id, actor_id, type) VALUES (?, ?, \'follow\')', [targetId, req.user.id]);
  return ok(res, { following: true });
};

exports.followers = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid user ID.');
  const users = await run(`SELECT u.${publicUserColumns.replaceAll(', ', ', u.')}
    FROM followers f JOIN users u ON u.id = f.follower_id
    WHERE f.following_id = ? ORDER BY f.created_at DESC`, [id]);
  return ok(res, { users });
};
exports.following = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid user ID.');
  const users = await run(`SELECT u.${publicUserColumns.replaceAll(', ', ', u.')}
    FROM followers f JOIN users u ON u.id = f.following_id
    WHERE f.follower_id = ? ORDER BY f.created_at DESC`, [id]);
  return ok(res, { users });
};

exports.search = async (req, res) => {
  const query = String(req.query.q || '').trim().slice(0, 80);
  if (!query) return ok(res, { users: [], posts: [] });
  const term = `%${query}%`;
  const users = await run(`SELECT id, username, full_name, profile_image
    FROM users WHERE username LIKE ? OR full_name LIKE ? ORDER BY username LIMIT 20`, [term, term]);
  const posts = await run(`SELECT p.id, p.user_id, p.content, p.image_path, p.created_at,
      u.username, u.full_name, u.profile_image,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count
    FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.content LIKE ? ORDER BY p.created_at DESC LIMIT 20`, [term]);
  return ok(res, { users, posts });
};

exports.notifications = async (req, res) => {
  const notifications = await run(`SELECT n.id, n.type, n.post_id, n.is_read, n.created_at,
      u.id AS actor_id, u.username, u.full_name, u.profile_image
    FROM notifications n JOIN users u ON u.id = n.actor_id
    WHERE n.recipient_id = ? ORDER BY n.created_at DESC LIMIT 100`, [req.user.id]);
  return ok(res, { notifications, unread: notifications.filter(item => !item.is_read).length });
};
exports.markRead = async (req, res) => {
  const id = positiveId(req.params.id);
  if (!id) return fail(res, 'Invalid notification ID.');
  const result = await run('UPDATE notifications SET is_read = 1 WHERE id = ? AND recipient_id = ?', [id, req.user.id]);
  if (!result.affectedRows) return fail(res, 'Notification not found.', 404);
  return ok(res, { message: 'Notification marked as read.' });
};
exports.markAllRead = async (req, res) => {
  await run('UPDATE notifications SET is_read = 1 WHERE recipient_id = ?', [req.user.id]);
  return ok(res, { message: 'All notifications marked as read.' });
};
