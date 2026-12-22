// POST /api/subscribe  { "email": "..." }  -> saves the email in Supabase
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

  const fail = () => res.status(500).json({ error: 'Could not sign you up. Please try again later.' });
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY');
    return fail();
  }

  try {
    const r = await fetch(`${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/subscribers`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SECRET_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ email })
    });
    // 409 = already subscribed; answer the same way so nobody can probe who is on the list
    if (r.ok || r.status === 409) return res.status(200).json({ ok: true });
    console.error('Supabase error', r.status, await r.text());
    return fail();
  } catch (err) {
    console.error(err);
    return fail();
  }
};
