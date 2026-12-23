// POST /api/subscribe  { "email": "..." }  -> saves the email in Supabase
const { db } = require('./_lib/content');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let email = '';
  try {
    email = String(req.body.email || '').trim().toLowerCase();
  } catch {
    // missing or malformed body: handled by the check below
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    // 409 = already subscribed; answer the same way so nobody can probe who is on the list
    await db('subscribers', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ email })
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    if (err.status === 409) return res.status(200).json({ ok: true });
    console.error('Subscribe error', err);
    return res.status(500).json({ error: 'Could not sign you up. Please try again later.' });
  }
};
