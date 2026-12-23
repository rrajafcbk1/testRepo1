// Default content, validation and Supabase storage
const ensureSchema = require('./schema');

const DEFAULTS = {
  meta: { title: 'Vidyastu | Learn by doing', description: '' },
  theme: { navy: '#0a1331', mid: '#2b3f78', mist: '#e8ecf7', white: '#ffffff' },
  header: { logo: '/assets/logo.png', logoAlt: 'Vidyastu home', nav: [
    { label: 'Courses', href: '#courses' }, { label: 'How it works', href: '#how' }, { label: 'Join', href: '#join' }] },
  hero: { heading: 'Learn it by trying it', text: 'Vidyastu is an online learning platform with short lessons, regular practice and feedback you can use.', button: 'Explore courses', buttonLink: '#courses' },
  quiz: { question: 'Try a question: what is 15% of 200?', options: ['15', '30', '45'], correct: 1, prompt: 'Pick an answer.',
    right: 'Correct. 10% is 20 and 5% is 10, so 15% is 30.', wrong: 'Not yet. Find 10% first, then add half of that.' },
  courses: { heading: 'Find your course', allLabel: 'All',
    categories: [{ id: 'school', label: 'School' }, { id: 'skills', label: 'Career skills' }],
    items: [['Mathematics', 'school', 'Concepts and practice problems, from fractions to calculus.'],
      ['Science', 'school', 'Physics, chemistry and biology explained with worked examples.'],
      ['Web development', 'skills', 'Build pages with HTML, CSS and JavaScript.'],
      ['Spoken English', 'skills', 'Everyday conversation, interviews and presentations.']]
      .map(([title, category, text]) => ({ title, category, text, linkText: 'Join ' + title, link: '#join' })) },
  how: { heading: 'How it works', steps: [
    { title: 'Watch', text: 'Take a short lesson at your own pace.' },
    { title: 'Practise', text: 'Answer questions while the idea is fresh.' },
    { title: 'Review', text: 'See what you missed and try again.' }] },
  join: { heading: 'Get course updates', placeholder: 'Your email address', button: 'Sign up', loading: 'Signing you up...',
    success: 'Thanks! You are signed up for course updates.', error: 'Could not sign you up. Please try again later.' },
  footer: { logoAlt: 'Vidyastu', copyright: 'Vidyastu. All rights reserved.' }
};

// Force saved data into the same shape as DEFAULTS
function clean(value, shape) {
  if (Array.isArray(shape)) return Array.isArray(value) ? value.slice(0, 50).map(v => clean(v, shape[0])) : shape;
  if (typeof shape === 'object') {
    return Object.fromEntries(Object.keys(shape).map(k => [k, clean(value == null ? undefined : value[k], shape[k])]));
  }
  if (typeof value !== typeof shape) return shape;
  if (typeof value !== 'string') return value;
  return value.slice(0, value.startsWith('data:image/') ? 500000 : 3000);
}

// Tolerate quotes, spaces or a pasted "NAME=" around a value
const env = name => String(process.env[name] || '').trim()
  .replace(new RegExp(`^${name}\\s*=\\s*`), '').replace(/^["']|["']$/g, '').trim();

// Turn a database failure into a fix the admin can act on. Never includes the key.
function explain(status, text) {
  if (/PGRST205|42P01/.test(text)) return 'The site_content table was not found. Check the Supabase connection in Vercel.';
  if (/42501/.test(text)) return 'Permission denied. Check that SUPABASE_SECRET_KEY is the secret key (not publishable or anon), and run the grant line in supabase.sql.';
  if (status === 401) return 'Supabase rejected the key. Copy the secret key from the same project as SUPABASE_URL.';
  return `Supabase returned ${status}: ${text.slice(0, 200)}`;
}

async function db(path, options = {}, retried = false) {
  const raw = env('SUPABASE_URL'), key = env('SUPABASE_SECRET_KEY');
  const fail = (hint, status, body) => { throw Object.assign(new Error(hint), { hint, status, body }); };
  if (!raw || !key) fail('SUPABASE_URL or SUPABASE_SECRET_KEY is missing. Add it for this environment in Vercel, then redeploy.');
  if (key.startsWith('sb_publishable_')) fail('SUPABASE_SECRET_KEY holds the publishable key. Use the secret key (sb_secret_...).');
  let origin;
  try { origin = new URL(raw).origin; } catch { fail('SUPABASE_URL is not a web address. It should look like https://xxxx.supabase.co'); }
  if (new URL(origin).hostname === 'supabase.com') fail('SUPABASE_URL is a dashboard link. Use the Project URL, https://xxxx.supabase.co');
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...options.headers };
  let r;
  try { r = await fetch(`${origin}/rest/v1/${path}`, { ...options, headers }); }
  catch { fail('Could not reach Supabase. Check SUPABASE_URL for typos and that the project is not paused.'); }
  const body = await r.text();
  if (!r.ok) {
    // First request after connecting Supabase: create the tables if they are missing
    if (!retried && (r.status === 404 || /PGRST205|42P01/.test(body))) {
      try { await ensureSchema(); return await db(path, options, true); }
      catch (err) { console.error('Supabase schema setup failed', err); }
    }
    fail(explain(r.status, body), r.status, body);
  }
  return { ok: true, status: r.status, body, json: () => Promise.resolve(body ? JSON.parse(body) : null) };
}

async function getContent() {
  const rows = await (await db('site_content?id=eq.1&select=data')).json();
  return rows.length ? clean(rows[0].data, DEFAULTS) : DEFAULTS;
}

async function saveContent(input) {
  const data = clean(input, DEFAULTS);
  await db('site_content', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: 1, data, updated_at: new Date().toISOString() })
  });
  return data;
}

module.exports = { DEFAULTS, getContent, saveContent, db };
