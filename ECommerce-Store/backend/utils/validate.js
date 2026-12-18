const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^[0-9+()\-\s]{7,20}$/;
const pincodeRe = /^[0-9]{5,10}$/;
function text(value, max = 255) { return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max; }
function positiveInt(value) { return Number.isInteger(Number(value)) && Number(value) > 0; }
function safeImageUrl(value) {
  if (value === null || value === undefined || value === '') return true;
  if (typeof value !== 'string' || value.length > 500) return false;
  try { const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:'; }
  catch { return false; }
}
module.exports = { emailRe, phoneRe, pincodeRe, text, positiveInt, safeImageUrl };
