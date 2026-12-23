const $ = id => document.getElementById(id);
const login = $('login'), editor = $('editor'), bar = $('bar'), msg = $('msg');
let data, dirty = false;

const NAMES = { meta: 'Browser tab and search', theme: 'Colours', header: 'Logo and menu', hero: 'Top banner', quiz: 'Quiz',
  courses: 'Courses', how: 'How it works', join: 'Sign-up form', footer: 'Footer' };
const LABELS = { navy: 'Main dark colour', mid: 'Accent', mist: 'Light background', white: 'White', href: 'Link', nav: 'Menu links',
  logoAlt: 'Logo description', items: 'Course list', allLabel: '“All” button text', right: 'Message for a right answer',
  wrong: 'Message for a wrong answer', correct: 'Correct answer', buttonLink: 'Button link' };
const BLANK = { nav: { label: 'New link', href: '#' }, options: 'New answer', categories: { label: 'New category' },
  items: { title: 'New course', category: '', text: '', linkText: 'Join', link: '#join' }, steps: { title: 'New step', text: '' } };
const label = k => LABELS[k] || k[0].toUpperCase() + k.slice(1);

async function api(url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(out.error || 'Request failed.'), { status: r.status });
  return out;
}
function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}
const changed = () => { dirty = true; msg.textContent = 'Unpublished changes'; };
const button = (text, onclick, disabled) => el('button', { type: 'button', textContent: text, onclick, disabled: !!disabled });

function field(obj, key, name) {
  const value = obj[key];
  const set = v => { obj[key] = v; changed(); };
  if (Array.isArray(value)) return list(value, key);
  let input;
  if (key === 'category' || key === 'correct') {
    const choices = key === 'category' ? data.courses.categories.map(c => [c.id, c.label]) : data.quiz.options.map((o, i) => [i, o]);
    input = el('select', {}, ...(key === 'category' ? [['', 'None']] : []).concat(choices).map(([v, t]) => new Option(t, v)));
    input.value = value;
    input.onchange = () => set(key === 'correct' ? Number(input.value) : input.value);
  } else if (key === 'logo') {
    const preview = el('img', { src: value, alt: 'Current logo', style: 'max-height:56px;background:var(--navy)' });
    input = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 300000) return alert('Choose an image under 300 KB.');
      const reader = new FileReader();
      reader.onload = () => { set(reader.result); preview.src = reader.result; };
      reader.readAsDataURL(file);
    };
    return el('label', {}, 'Logo (PNG, JPG or WebP, under 300 KB)', preview, input);
  } else {
    const long = ['text', 'description', 'right', 'wrong'].includes(key);
    input = el(long ? 'textarea' : 'input', long ? { rows: 3 } : {});
    if (value.startsWith('#') && value.length === 7 && key in data.theme) input.type = 'color';
    input.value = value;
    input.oninput = () => set(input.value);
    // Redraw so dropdowns show the new names
    if (key === 'label' || typeof obj.id === 'undefined' && Array.isArray(obj)) input.onchange = draw;
  }
  return el('label', {}, name || label(key), input);
}

function list(items, key) {
  const move = (i, j) => {
    const q = data.quiz, answer = q.options[q.correct];
    [items[i], items[j]] = [items[j], items[i]];
    if (items === q.options) q.correct = items.indexOf(answer);
    changed(); draw();
  };
  const remove = i => {
    if (!confirm('Delete this item?')) return;
    items.splice(i, 1);
    const q = data.quiz;
    if (key === 'options' && (i < q.correct || q.correct >= items.length)) q.correct = Math.max(0, q.correct - 1);
    changed(); draw();
  };
  const add = () => {
    const item = structuredClone(BLANK[key]);
    if (key === 'categories') item.id = 'c' + Date.now();
    items.push(item); changed(); draw();
  };
  return el('div', {}, el('h3', { textContent: label(key), style: 'margin-top:20px' }),
    ...items.map((item, i) => el('fieldset', {},
      ...(typeof item === 'string' ? [field(items, i, 'Answer ' + (i + 1))]
        : Object.keys(item).filter(k => k !== 'id').map(k => field(item, k))),
      button('Move up', () => move(i, i - 1), i === 0),
      button('Move down', () => move(i, i + 1), i === items.length - 1),
      button('Delete', () => remove(i)))),
    Object.assign(button('Add item', add), { className: 'add' }));
}

function draw() {
  const open = new Set([...editor.querySelectorAll('details[open]')].map(d => d.id));
  editor.replaceChildren(...Object.keys(NAMES).map(s => el('details', { id: s, open: open.has(s) },
    el('summary', { textContent: NAMES[s] }), ...Object.keys(data[s]).map(k => field(data[s], k)))));
}

function showLogin(text = '') {
  login.hidden = false; bar.hidden = true; editor.hidden = true;
  $('error').textContent = text;
}
async function load() {
  try {
    // Keep unpublished edits if the session expired while editing
    if (!dirty) { data = await api('/api/content'); draw(); }
    login.hidden = true; bar.hidden = false; editor.hidden = false;
  } catch (err) { showLogin(err.status === 401 ? '' : err.message); }
}

login.onsubmit = async e => {
  e.preventDefault();
  try {
    await api('/api/login', 'POST', Object.fromEntries(new FormData(login)));
    login.reset(); load();
  } catch (err) { $('error').textContent = err.message; }
};
$('save').onclick = async () => {
  msg.textContent = 'Publishing...';
  try {
    await api('/api/content', 'PUT', data);
    dirty = false; msg.textContent = 'Published. Refresh the site to see it.';
  } catch (err) {
    if (err.status === 401) return showLogin('Session expired. Sign in again, then publish.');
    msg.textContent = err.message;
  }
};
$('logout').onclick = async () => {
  if (dirty && !confirm('Discard unpublished changes?')) return;
  await api('/api/login', 'DELETE'); dirty = false; location.reload();
};
onbeforeunload = e => { if (dirty) e.preventDefault(); };
load();
