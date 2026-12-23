// GET = load content, PUT = publish it. Signed-in admin only.
const auth = require('./_lib/auth');
const { getContent, saveContent } = require('./_lib/content');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!auth.loggedIn(req)) return res.status(401).json({ error: 'Please sign in.' });
  try {
    if (req.method === 'GET') return res.status(200).json(await getContent());
    if (req.method === 'PUT' && String(req.headers['content-type']).startsWith('application/json')) {
      return res.status(200).json(await saveContent(req.body));
    }
    res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error. Check that supabase.sql was run and the Supabase variables are set.' });
  }
};
