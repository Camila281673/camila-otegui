// Genera el sitio estático en dist/ a partir de content/*.json. Sin dependencias.
const fs = require('fs');
const path = require('path');

const SITE = 'https://camila-otegui.vercel.app';
const EMAIL = 'vcotegui@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/vcotegui';
const GITHUB = 'https://github.com/Camila281673';
const START = 2019, END = 2027;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pct = n => +(n * 100).toFixed(2) + '%';
const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;

function timeline(c) {
  const years = [];
  for (let y = START; y < END; y++) years.push(`<span>${y}</span>`);
  const rows = c.timeline.map((t, i) => {
    const len = t.to - t.from, w = 1 / len;
    const mask = `linear-gradient(90deg, rgba(0,0,0,${t.fadeIn ? .12 : 1}) 0, #000 ${t.fadeIn ? pct(w) : 0}, #000 ${t.fadeOut ? pct(1 - w) : '100%'}, rgba(0,0,0,${t.fadeOut ? .12 : 1}) 100%)`;
    return `<li><a class="row ${t.kind}" href="${t.href}">
      <span class="row-label"><strong>${esc(t.label)}</strong> <span>${esc(t.sub)}</span></span>
      <span class="track"><span class="bar" style="left:${pct((t.from - START) / (END - START))};width:${pct(len / (END - START))};--i:${i};-webkit-mask-image:${mask};mask-image:${mask}"></span></span>
      <span class="row-dates">${esc(t.dates)}</span></a></li>`;
  }).join('');
  return `<section class="timeline wrap" aria-labelledby="t-title">
    <div class="timeline-head"><h2 id="t-title">${esc(c.timelineTitle)}</h2>
      <p class="legend"><span class="key work">${esc(c.work)}</span><span class="key study">${esc(c.study)}</span></p></div>
    <div class="axis" aria-hidden="true"><div>${years.join('')}</div></div>
    <ol>${rows}</ol>
    <p class="note">${esc(c.timelineNote)}</p>
  </section>`;
}

function validation(c) {
  let r = '';
  for (let i = 0; i < 8; i++) {
    const y = i * 26, train = 150 + i * 50;
    r += `<rect class="v-train" x="0" y="${y}" width="${train}" height="16" rx="3"/><rect class="v-gap" x="${train + 3}" y="${y + 6}" width="18" height="4"/><rect class="v-test" x="${train + 24}" y="${y}" width="70" height="16" rx="3"/>`;
  }
  return `<figure><h3>${esc(c.valTitle)}</h3><p>${esc(c.valText)}</p>
    <svg viewBox="0 0 594 198" aria-hidden="true">${r}</svg>
    <p class="legend"><span class="key train">${esc(c.valLegend[0])}</span><span class="key gap">${esc(c.valLegend[1])}</span><span class="key test">${esc(c.valLegend[2])}</span></p>
    <figcaption>${esc(c.valCaption)}</figcaption></figure>`;
}

const groups = j => j.groups.map(g => `<div class="group">${g.name ? `<h4>${esc(g.name)}</h4>` : ''}${list(g.items)}</div>`).join('');

function page(c) {
  const es = c.lang === 'es' ? c.path : c.otherPath, en = c.lang === 'en' ? c.path : c.otherPath;
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<link rel="canonical" href="${SITE}${c.path}">
<link rel="alternate" hreflang="es" href="${SITE}${es}">
<link rel="alternate" hreflang="en" href="${SITE}${en}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:url" content="${SITE}${c.path}">
<meta property="og:image" content="${SITE}/img/og-${c.lang}.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
</head>
<body>
<a class="skip" href="#main">${esc(c.skip)}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${c.path}">Camila Otegui</a>
  <nav aria-label="${esc(c.menuLabel)}">${c.nav.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join('')}</nav>
  <div class="tools-top"><a href="${c.otherPath}" lang="${c.otherLang}" hreflang="${c.otherLang}">${esc(c.otherLabel)}</a>
  <button type="button" id="theme" aria-label="${esc(c.themeLabel)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
</div></header>
<main id="main">
  <section class="hero wrap">
    <div>
      <h1>${esc(c.headline)}</h1>
      <p class="lead">${esc(c.lead)}</p>
      <p class="actions"><a class="btn primary" href="${c.pdf}" download>${esc(c.download)}</a><a class="btn" href="mailto:${EMAIL}">${esc(c.write)}</a><a class="link" href="${LINKEDIN}">LinkedIn</a><a class="link" href="${GITHUB}">GitHub</a></p>
    </div>
    <aside><img src="/img/camila.webp" width="327" height="299" alt="${esc(c.photoAlt)}">
      <ul>${c.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></aside>
  </section>
  ${timeline(c)}
  <section class="wrap" id="experiencia"><h2>${esc(c.expTitle)}</h2>
    ${c.jobs.map(j => `<article class="job" id="${j.id}"><header><h3>${esc(j.company)}</h3><p>${esc(j.role)}</p><p class="dates">${esc(j.dates)}</p></header><div class="groups">${groups(j)}</div></article>`).join('')}
  </section>
  <section class="project" id="proyecto"><div class="wrap">
    <div><h2>${esc(c.projTitle)}</h2><p class="intro">${esc(c.projIntro)}</p>
      <dl>${c.projPoints.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
    ${validation(c)}
  </div></section>
  <section class="wrap" id="formacion"><h2>${esc(c.eduTitle)}</h2>
    <ul class="edu">${c.education.map(e => `<li><h3>${esc(e.name)}</h3><p>${esc(e.place)}</p><p class="dates">${esc(e.dates)}</p>${e.text ? `<p class="about">${esc(e.text)}</p>` : ''}</li>`).join('')}</ul>
  </section>
  <section class="wrap" id="herramientas"><h2>${esc(c.toolsTitle)}</h2>
    <dl class="tools">${c.tools.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  </section>
  <section class="contact wrap" id="contacto"><h2>${esc(c.contactTitle)}</h2><p>${esc(c.contactText)}</p>
    <a class="mail" href="mailto:${EMAIL}">${EMAIL}</a>
    <p class="actions"><a class="btn primary" href="${c.pdf}" download>${esc(c.download)}</a><a class="link" href="${LINKEDIN}">LinkedIn</a><a class="link" href="${GITHUB}">GitHub</a></p>
  </section>
</main>
<script src="/main.js" defer></script>
</body>
</html>`;
}

// Versión de una página para imprimir: de aquí salen los PDF (ver scripts/pdf.ps1).
function printCv(c) {
  return `<!doctype html><html lang="${c.lang}"><meta charset="utf-8"><title>${esc(c.title)}</title><style>
@page{size:A4;margin:11mm 15mm}*{box-sizing:border-box;margin:0;padding:0}
body{font:8.7pt/1.36 Arial,sans-serif;color:#12211f}h1{font-size:21pt;line-height:1.1}
h2{font-size:10.5pt;color:#0b6b63;border-bottom:1px solid #b9c7c3;margin:8pt 0 4pt;padding-bottom:1.5pt}
h3{font-size:9.4pt;display:flex;justify-content:space-between;margin-top:4pt}h3 span{font-weight:400;color:#4c5f5c;font-size:8.5pt}
h3 i{font-style:normal;font-weight:400;margin-left:4pt}ul{padding-left:11pt}.m{color:#4c5f5c}a{color:inherit;text-decoration:none}</style>
<h1>Camila Otegui</h1><p>${esc(c.role)}</p>
<p class="m">${EMAIL} | <a href="${LINKEDIN}">linkedin.com/in/vcotegui</a> | <a href="${SITE}${c.path}">${SITE.slice(8)}</a> | ${c.facts.map(esc).join(' | ')}</p>
<h2>${esc(c.summaryTitle)}</h2><p>${esc(c.summary)}</p>
<h2>${esc(c.expTitle)}</h2>${c.jobs.map(j => `<h3>${esc(j.company)}, ${esc(j.role)}<span>${esc(j.dates)}</span></h3>${list([].concat(...j.groups.map(g => g.items)))}`).join('')}
<h2>${esc(c.projShort)}</h2><p><strong>${esc(c.projTitle)}.</strong> ${c.projPoints.map(p => `${esc(p[0])}: ${esc(p[1])}`).join(' ')}</p>
<h2>${esc(c.eduTitle)}</h2>${c.education.map(e => `<h3><b>${esc(e.name)} <i>${esc(e.place)}</i></b><span>${esc(e.dates)}</span></h3>${e.text ? `<p>${esc(e.text)}</p>` : ''}`).join('')}
<h2>${esc(c.toolsTitle)}</h2>${c.tools.map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${esc(v)}</p>`).join('')}</html>`;
}

function copy(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, f.name), b = path.join(to, f.name);
    f.isDirectory() ? copy(a, b) : fs.copyFileSync(a, b);
  }
}

const root = __dirname, dist = path.join(root, 'dist'), print = path.join(root, '.print');
copy(path.join(root, 'public'), dist);
fs.mkdirSync(path.join(dist, 'en'), { recursive: true });
fs.mkdirSync(print, { recursive: true });
for (const lang of ['es', 'en']) {
  const c = JSON.parse(fs.readFileSync(path.join(root, 'content', lang + '.json'), 'utf8'));
  fs.writeFileSync(path.join(dist, lang === 'es' ? 'index.html' : 'en/index.html'), page(c));
  fs.writeFileSync(path.join(print, lang + '.html'), printCv(c));
}
console.log('Sitio generado en dist/');
