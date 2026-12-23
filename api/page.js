// Builds the public page from the saved content on every visit
const { DEFAULTS, getContent } = require('./_lib/content');

const e = s => String(s).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const url = s => e(/^(#|\/|https?:|mailto:|tel:)/i.test(s) ? s : '#');
const color = (v, k) => /^#[0-9a-f]{6}$/i.test(v) ? v : DEFAULTS.theme[k];

const render = c => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(c.meta.title)}</title>
<meta name="description" content="${e(c.meta.description)}">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/style.css">
<style>:root{--navy:${color(c.theme.navy,'navy')};--mid:${color(c.theme.mid,'mid')};--mist:${color(c.theme.mist,'mist')};--white:${color(c.theme.white,'white')}}</style>
</head>
<body>
<header><div class="wrap">
 <a href="#home"><img class="logo" src="${e(c.header.logo)}" alt="${e(c.header.logoAlt)}"></a>
 <nav>${c.header.nav.map(n => `<a href="${url(n.href)}">${e(n.label)}</a>`).join('')}</nav>
</div></header>
<main>
<section class="hero" id="home"><div class="wrap two">
 <div>
  <h1>${e(c.hero.heading)}</h1>
  <p>${e(c.hero.text)}</p>
  <a class="btn" href="${url(c.hero.buttonLink)}">${e(c.hero.button)}</a>
 </div>
 <div class="quiz" data-right="${e(c.quiz.right)}" data-wrong="${e(c.quiz.wrong)}">
  <h3>${e(c.quiz.question)}</h3>
  <div id="answers">${c.quiz.options.map((o, i) => `<button data-ok="${i === c.quiz.correct}">${e(o)}</button>`).join('')}</div>
  <p id="feedback" role="status">${e(c.quiz.prompt)}</p>
 </div>
</div></section>
<section id="courses"><div class="wrap">
 <h2>${e(c.courses.heading)}</h2>
 <div class="filters">
  <button data-f="all" aria-pressed="true">${e(c.courses.allLabel)}</button>
  ${c.courses.categories.map(x => `<button data-f="${e(x.id)}" aria-pressed="false">${e(x.label)}</button>`).join('')}
 </div>
 ${c.courses.items.map(x => `<div class="course" data-c="${e(x.category)}"><h3>${e(x.title)}</h3><p>${e(x.text)}</p><a href="${url(x.link)}">${e(x.linkText)}</a></div>`).join('')}
</div></section>
<section class="how" id="how"><div class="wrap">
 <h2>${e(c.how.heading)}</h2>
 <ol class="steps">${c.how.steps.map(s => `<li><h3>${e(s.title)}</h3><p>${e(s.text)}</p></li>`).join('')}</ol>
</div></section>
<section id="join"><div class="wrap">
 <h2>${e(c.join.heading)}</h2>
 <form id="form" data-loading="${e(c.join.loading)}" data-success="${e(c.join.success)}" data-error="${e(c.join.error)}">
  <input type="email" aria-label="Email address" placeholder="${e(c.join.placeholder)}" required>
  <button>${e(c.join.button)}</button>
 </form>
 <p id="status" role="status"></p>
</div></section>
</main>
<footer><div class="wrap">
 <img class="logo" src="${e(c.header.logo)}" alt="${e(c.footer.logoAlt)}">
 <p>&copy; <span id="year"></span> ${e(c.footer.copyright)}</p>
</div></footer>
<script src="/js/script.js"></script>
</body>
</html>`;

module.exports = async (req, res) => {
  let content = DEFAULTS;
  try { content = await getContent(); } catch (err) { console.error(err); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(render(content));
};
