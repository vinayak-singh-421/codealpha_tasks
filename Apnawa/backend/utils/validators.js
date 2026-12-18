const USERNAME_RE = /^[a-zA-Z0-9_]{3,30}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}
function validateRegistration({ fullName, username, email, password } = {}) {
  const name = String(fullName || '').trim();
  const handle = String(username || '').trim();
  const normalizedEmail = normalizeEmail(email);
  const pass = String(password || '');
  if (!name || name.length > 100) return 'Full name is required (maximum 100 characters).';
  if (!USERNAME_RE.test(handle)) return 'Username must be 3–30 characters using letters, numbers or underscores.';
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 190) return 'Enter a valid email address.';
  if (pass.length < 8 || pass.length > 72) return 'Password must contain 8–72 characters.';
  return null;
}
function validateProfile({ full_name: fullName, bio } = {}) {
  if (typeof fullName !== 'string' || !fullName.trim() || fullName.trim().length > 100) return 'Name is required (maximum 100 characters).';
  if (bio != null && String(bio).length > 300) return 'Bio must be 300 characters or fewer.';
  return null;
}
function validatePost(content, hasImage = false) {
  const value = String(content || '').trim();
  if (!value && !hasImage) return 'Write something or add an image.';
  if (value.length > 5000) return 'Post must be 5,000 characters or fewer.';
  return null;
}
function validateComment(content) {
  const value = String(content || '').trim();
  if (!value || value.length > 1000) return 'Comment must be 1–1,000 characters.';
  return null;
}
function positiveId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
module.exports = { USERNAME_RE, EMAIL_RE, normalizeEmail, validateRegistration, validateProfile, validatePost, validateComment, positiveId };
