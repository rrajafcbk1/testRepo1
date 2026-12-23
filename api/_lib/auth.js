const crypto = require('crypto');
const HOURS = 8;

const configured = () => ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SESSION_SECRET'].every(k => process.env[k]);
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
// The key includes the login, so changing it in Vercel signs out old sessions
const sign = exp => crypto.createHmac('sha256', process.env.SESSION_SECRET)
  .update(`${exp}|${process.env.ADMIN_USERNAME}|${process.env.ADMIN_PASSWORD}`).digest('hex');

function checkLogin(user, pass) {
  const u = same(user, process.env.ADMIN_USERNAME), p = same(pass, process.env.ADMIN_PASSWORD);
  return u && p;
}
function cookie(value, maxAge) {
  return `session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${maxAge}`;
}
function newSession() {
  const exp = Date.now() + HOURS * 3600e3;
  return cookie(`${exp}.${sign(exp)}`, HOURS * 3600);
}
function loggedIn(req) {
  const m = /(?:^|;\s*)session=(\d+)\.([a-f0-9]+)/.exec(req.headers.cookie || '');
  return !!m && configured() && Number(m[1]) > Date.now() && same(m[2], sign(m[1]));
}

module.exports = { configured, checkLogin, newSession, loggedIn, endSession: () => cookie('', 0) };
