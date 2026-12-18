const test = require('node:test');
const assert = require('node:assert/strict');
const { emailRe, phoneRe, pincodeRe, text, positiveInt, safeImageUrl } = require('../backend/utils/validate');

test('email validation accepts a basic valid email', () => assert.equal(emailRe.test('learner@example.com'), true));
test('email validation rejects malformed email', () => assert.equal(emailRe.test('not-an-email'), false));
test('text validation rejects blank and overlong strings', () => {
  assert.equal(text('   '), false);
  assert.equal(text('x'.repeat(6), 5), false);
  assert.equal(text('valid', 5), true);
});
test('positive integer validation rejects zero, negatives and decimals', () => {
  assert.equal(positiveInt(0), false);
  assert.equal(positiveInt(-1), false);
  assert.equal(positiveInt(2.5), false);
  assert.equal(positiveInt(3), true);
});
test('phone and PIN validation accept expected formats only', () => {
  assert.equal(phoneRe.test('+91 9876543210'), true);
  assert.equal(phoneRe.test('phone'), false);
  assert.equal(pincodeRe.test('273001'), true);
  assert.equal(pincodeRe.test('12AB'), false);
});
test('image URL validation allows HTTP(S) and rejects unsafe schemes', () => {
  assert.equal(safeImageUrl('https://example.com/image.jpg'), true);
  assert.equal(safeImageUrl('http://example.com/image.jpg'), true);
  assert.equal(safeImageUrl('javascript:alert(1)'), false);
  assert.equal(safeImageUrl('not-a-url'), false);
  assert.equal(safeImageUrl(''), true);
});
