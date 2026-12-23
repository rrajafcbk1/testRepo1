// POST = sign in, DELETE = sign out
const auth = require('./_lib/auth');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', auth.endSession());
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!auth.configured()) {
    return res.status(500).json({ error: 'Set ADMIN_USERNAME, ADMIN_PASSWORD and SESSION_SECRET in Vercel, then redeploy.' });
  }
  let body = {};
  try { body = req.body || {}; } catch { /* malformed JSON */ }
  if (!auth.checkLogin(body.username || '', body.password || '')) {
    await new Promise(r => setTimeout(r, 1000)); // slows down guessing
    return res.status(401).json({ error: 'Wrong user ID or password.' });
  }
  res.setHeader('Set-Cookie', auth.newSession());
  res.status(200).json({ ok: true });
};
