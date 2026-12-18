const test = require('node:test');
const assert = require('node:assert/strict');
const {
  USERNAME_RE, normalizeEmail, validateRegistration, validateProfile,
  validatePost, validateComment, positiveId
} = require('../backend/utils/validators');

test('username accepts only 3–30 letters, digits and underscores', () => {
  assert.equal(USERNAME_RE.test('apnawa_user9'), true);
  assert.equal(USERNAME_RE.test('ab'), false);
  assert.equal(USERNAME_RE.test('bad-name'), false);
  assert.equal(USERNAME_RE.test('a'.repeat(31)), false);
});

test('email normalization and registration validation', () => {
  assert.equal(normalizeEmail('  USER@Example.COM '), 'user@example.com');
  assert.equal(validateRegistration({ fullName: 'A User', username: 'user_1', email: 'user@example.com', password: 'StrongPass1' }), null);
  assert.match(validateRegistration({ fullName: '', username: 'user_1', email: 'user@example.com', password: 'StrongPass1' }), /Full name/);
  assert.match(validateRegistration({ fullName: 'A User', username: 'bad-name', email: 'user@example.com', password: 'StrongPass1' }), /Username/);
  assert.match(validateRegistration({ fullName: 'A User', username: 'user_1', email: 'invalid', password: 'StrongPass1' }), /email/);
  assert.match(validateRegistration({ fullName: 'A User', username: 'user_1', email: 'user@example.com', password: 'short' }), /Password/);
});

test('profile validation enforces name and bio limits', () => {
  assert.equal(validateProfile({ full_name: 'Apnawa User', bio: 'Hello' }), null);
  assert.match(validateProfile({ full_name: '  ', bio: '' }), /Name/);
  assert.match(validateProfile({ full_name: 'Valid Name', bio: 'x'.repeat(301) }), /Bio/);
});

test('posts allow text or an image and enforce content length', () => {
  assert.equal(validatePost('Hello Apnawa', false), null);
  assert.equal(validatePost('', true), null);
  assert.match(validatePost('', false), /Write something/);
  assert.match(validatePost('x'.repeat(5001), false), /5,000/);
});

test('comments require 1–1000 characters', () => {
  assert.equal(validateComment('Nice post'), null);
  assert.match(validateComment('  '), /Comment/);
  assert.match(validateComment('x'.repeat(1001)), /Comment/);
});

test('IDs accept only positive safe integers', () => {
  assert.equal(positiveId('42'), 42);
  assert.equal(positiveId('0'), null);
  assert.equal(positiveId('-2'), null);
  assert.equal(positiveId('abc'), null);
  assert.equal(positiveId('9007199254740992'), null);
});
