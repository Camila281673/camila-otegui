// Genera el sitio estático en dist/ a partir de content/*.json. Sin dependencias.
const fs = require('fs');
const path = require('path');

const SITE = 'https://camila-otegui.vercel.app';
const EMAIL = 'vcotegui@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/vcotegui';
const GITHUB = 'https://github.com/Camila281673';
const PREVIEW = 2; // proyectos que se muestran en la página principal

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;

const chips = a => `<ul class="chips">${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
const bar = (name, side = '') => `<div class="win-bar"><i></i><i></i><i></i><span>${esc(name)}</span><small>${esc(side)}</small></div>`;
const sql = s => esc(s).replace(/'[^']*'/g, '<q>$&</q>').replace(/\b(SELECT|FROM|WHERE|ORDER BY|DESC|AND|IN)\b/g, '<b>$1</b>');

// Portada: cada archivo es una consulta con su resultado ya escrito en la página.
function editor(c, projects) {
  const files = c.queries.map(q => q.projects ? { ...q, rows: projects.map(p => [text(p, c).titulo, (p.herramientas || []).join(', '), c.projectsPath + p.slug + '/']) } : q);
  return `<div class="win editor">${bar('cv.db', 'SQL')}
    <div class="editor-body"><div class="files" role="tablist" aria-label="${esc(c.queriesLabel)}">${files.map((q, i) => `<button type="button" role="tab" id="t${i}" aria-controls="q${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${esc(q.file)}</button>`).join('')}</div>
    <div class="results">${files.map((q, i) => `<div role="tabpanel" id="q${i}" aria-labelledby="t${i}"${i ? ' hidden' : ''}>
      <pre><code>${q.sql.map(sql).join('\n')}</code></pre><p class="ok">${q.rows.length} ${esc(c.rowsLabel)}</p>
      <table><thead><tr>${q.cols.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${q.rows.map(r => `<tr><td>${r[2] ? `<a href="${r[2]}">${esc(r[0])}</a>` : esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div></div></div>`;
}

const notebook = c => `<div class="win notebook">${bar(c.notebook.file, 'Python 3')}
  <div class="cell"><span class="n">In [1]:</span><pre><code><b>import</b> pandas <b>as</b> pd
cv = pd.read_csv(<q>"${esc(c.notebook.csv)}"</q>)
cv.groupby(<q>"${esc(c.notebook.group)}"</q>)[<q>"${esc(c.notebook.col)}"</q>].apply(list)</code></pre></div>
  <div class="cell"><span class="n out">Out[1]:</span><dl>${c.tools.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${chips(v.split(', '))}</dd></div>`).join('')}</dl></div></div>`;

const commit = (c, j, i) => `<li class="commit ${j.tag}" id="${j.id}"><article class="win"><header><p class="tags">${i ? '' : '<span class="head">HEAD</span>'}<span>${esc(c.tagNames[j.tag])}</span></p><p class="dates">${esc(j.dates)}</p></header>
  <h3>${esc(j.company)}</h3><p class="role">${esc(j.role)}</p>
  <div class="groups">${j.groups.map(g => `<div>${g.name ? `<h4>${esc(g.name)}</h4>` : ''}${list(g.items)}</div>`).join('')}</div></article></li>`;

function education(c) {
  const k = c.eduKeys, line = (n, s) => `<p style="--n:${n}">${s}</p>`, val = (key, v, end = ',') => `<b>"${esc(key)}"</b>: <q>"${esc(v)}"</q>${end}`;
  const one = (e, last) => {
    const parts = e.text ? e.text.split(/(?<=\.) (?=[^:.]+: )/).map(s => s.replace(/\.$/, '').split(/: (.*)/)) : [];
    const nested = parts.length > 1;
    return line(1, '{') + line(2, val(k[0], e.name)) + line(2, val(k[1], e.place)) + line(2, val(k[2], e.dates, e.text ? ',' : ''))
      + (nested ? line(2, `<b>"${esc(k[3])}"</b>: {`) + parts.map((p, i) => line(3, val(p[0], p[1], i < parts.length - 1 ? ',' : ''))).join('') + line(2, '}') : e.text ? line(2, val(k[3], e.text.replace(/\.$/, ''), '')) : '')
      + line(1, last ? '}' : '},');
  };
  return `<div class="win json">${bar(k[4], 'JSON')}<div class="code">${line(0, '[')}${c.education.map((e, i) => one(e, i === c.education.length - 1)).join('')}${line(0, ']')}</div></div>`;
}

const letter = r => `<div class="win letter">${bar(r.file, 'Markdown')}<div><blockquote><p>${esc(r.quote)}</p></blockquote>
  <p class="by"><strong>${esc(r.name)}</strong><span>${esc(r.role)}</span></p>
  <details><summary>${esc(r.more)}</summary>${r.text.map(t => `<p>${esc(t)}</p>`).join('')}<p class="dates">${esc(r.note)}</p></details></div>
  <div class="second"><blockquote><p>${esc(r.second.quote)}</p></blockquote><p class="by"><strong>${esc(r.second.name)}</strong><span>${esc(r.second.role)}</span></p></div></div>`;

const waves = `<svg class="waves" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true"><path d="M0 250C150 330 250 120 420 210S700 470 880 330 1180 90 1440 240"/><path d="M0 640C190 520 310 760 520 610S860 380 1040 520 1290 640 1440 430"/><path d="M0 800C260 860 420 660 640 760S1090 860 1440 700"/></svg>`;

// Marco común de todas las páginas. m: título, descripción y rutas en cada idioma.
function shell(c, m, main) {
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.description)}">
<meta name="theme-color" content="#0d111c">
<link rel="canonical" href="${SITE}${m[c.lang]}">
<link rel="alternate" hreflang="es" href="${SITE}${m.es}">
<link rel="alternate" hreflang="en" href="${SITE}${m.en}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.description)}">
<meta property="og:url" content="${SITE}${m[c.lang]}">
<meta property="og:image" content="${SITE}${m.image || `/img/og-${c.lang}.png`}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<a class="skip" href="#main">${esc(c.skip)}</a>
${waves}
<header class="top"><div class="wrap">
  <a class="brand" href="${c.path}">Camila Otegui</a>
  <nav aria-label="${esc(c.menuLabel)}">${c.nav.map(([h, l]) => `<a href="${m.home ? h : h === '#proyectos' ? c.projectsPath : c.path + h}">${esc(l)}</a>`).join('')}</nav>
  <a class="lang" href="${m[c.otherLang]}" lang="${c.otherLang}" hreflang="${c.otherLang}">${esc(c.otherLabel)}</a>
  <a class="btn primary" href="mailto:${EMAIL}">${esc(c.write)}</a>
</div></header>
<main id="main">${main}</main>
<footer class="wrap"><p>© 2026 Camila Otegui</p><p><a href="${LINKEDIN}">LinkedIn</a><a href="${GITHUB}">GitHub</a><a href="#main">${esc(c.toTop)}</a></p></footer>
<script src="/main.js" defer></script>
</body>
</html>`;
}

// Lee cada carpeta de projects/. Las que empiezan con "_" se ignoran.
function loadProjects(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && d.name[0] !== '_').map(d => {
    if (!/^[a-z0-9-]+$/.test(d.name)) throw new Error(`La carpeta "projects/${d.name}" solo puede usar minúsculas, números y guiones.`);
    const file = path.join(dir, d.name, 'proyecto.json');
    if (!fs.existsSync(file)) throw new Error(`Falta projects/${d.name}/proyecto.json`);
    let p;
    try { p = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw new Error(`projects/${d.name}/proyecto.json tiene un error: ${e.message}`); }
    if (!p.es || !p.es.titulo || !p.es.resumen) throw new Error(`projects/${d.name}/proyecto.json necesita "es" con "titulo" y "resumen".`);
    const files = fs.readdirSync(path.join(dir, d.name)).sort();
    const images = files.filter(f => /\.(png|jpe?g|webp|gif|svg)$/i.test(f));
    p.slug = d.name;
    p.cover = images.find(f => /^portada\./i.test(f));
    p.images = images.filter(f => f !== p.cover);
    p.pdfs = files.filter(f => /\.pdf$/i.test(f));
    p.demo = files.includes('demo.html');
    return p;
  }).sort((a, b) => (a.orden || 99) - (b.orden || 99));
}

const text = (p, c) => p[c.lang] || p.es;
const asset = (p, f) => `/proyectos/${p.slug}/${encodeURIComponent(f)}`;

function card(c, p, h) {
  const t = text(p, c), cover = p.cover || p.images[0], url = `${c.projectsPath}${p.slug}/`;
  return `<li class="win project">${cover ? `<a class="cover" href="${url}" tabindex="-1" aria-hidden="true"><img src="${asset(p, cover)}" alt="" loading="lazy"></a>` : ''}
    <div><p class="dates">${esc(t.fecha || '')}</p><${h}><a href="${url}">${esc(t.titulo)}</a></${h}><p>${esc(t.resumen)}</p>${chips(p.herramientas || [])}
    <p class="links"><a href="${url}">${esc(c.seeProject)}</a>${p.codigo ? `<a href="${esc(p.codigo)}">${esc(c.code)}</a>` : ''}</p></div></li>`;
}

function projectPage(c, p) {
  const t = text(p, c), captions = t.imagenes || {};
  const links = [[p.web, c.site], [p.codigo, c.code], [p.video, c.video]].filter(l => /^https?:\/\//.test(l[0] || ''));
  return shell(c, {
    title: `${t.titulo} | Camila Otegui`, description: t.resumen,
    es: `/proyectos/${p.slug}/`, en: `/en/projects/${p.slug}/`,
    image: p.cover && !/svg$/i.test(p.cover) ? asset(p, p.cover) : ''
  }, `
  <article class="wrap detail">
    <p><a href="${c.projectsPath}">${esc(c.allProjects)}</a></p>
    <h1>${esc(t.titulo)}</h1>
    <p class="lead">${esc(t.resumen)}</p>
    ${links.length ? `<p class="actions">${links.map(([u, l], i) => `<a class="btn${i ? '' : ' primary'}" href="${esc(u)}">${esc(l)}</a>`).join('')}</p>` : ''}
    ${p.demo ? `<section class="viewer"><header><h2>${esc(c.demo)}</h2><a href="${asset(p, 'demo.html')}">${esc(c.fullscreen)}</a></header>
      <iframe src="${asset(p, 'demo.html')}" title="${esc(t.titulo)}"></iframe></section>` : ''}
    <div class="about-project"><div>${(t.descripcion || []).map(x => `<p>${esc(x)}</p>`).join('')}
      <p class="dates">${t.fecha ? esc(t.fecha) : ''}</p></div>
      <dl>${(t.puntos || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      ${p.herramientas ? `<div><dt>${esc(c.toolsUsed)}</dt><dd>${p.herramientas.map(esc).join(', ')}</dd></div>` : ''}</dl></div>
    ${p.images.map(f => `<figure><a href="${asset(p, f)}"><img src="${asset(p, f)}" alt="${esc(captions[f] || t.titulo)}" loading="lazy"></a>${captions[f] ? `<figcaption>${esc(captions[f])}</figcaption>` : ''}</figure>`).join('')}
    ${p.pdfs.map(f => `<section class="viewer"><header><h2>${esc(c.doc)}</h2><a href="${asset(p, f)}">${esc(c.openPdf)}</a></header><iframe src="${asset(p, f)}" title="${esc(f)}" loading="lazy"></iframe></section>`).join('')}
  </article>`);
}

function projectsPage(c, projects) {
  return shell(c, { title: `${c.projectsTitle} | Camila Otegui`, description: c.projectsLead, es: '/proyectos/', en: '/en/projects/' }, `
  <div class="wrap detail"><h1>${esc(c.projectsTitle)}</h1><p class="lead">${esc(c.projectsLead)}</p>
    <ul class="cards">${projects.map(p => card(c, p, 'h2')).join('')}</ul></div>`);
}

function page(c, projects) {
  return shell(c, { title: c.title, description: c.description, es: '/', en: '/en/', home: true }, `
  <section class="hero wrap">
    <h1>${esc(c.headline)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <p class="actions"><a class="btn primary" href="${c.pdf}" download>${esc(c.download)}</a><a class="link" href="#proyectos">${esc(c.seeWork)}</a></p>
    ${editor(c, projects)}
  </section>
  <section class="wrap about" id="perfil"><img src="/img/camila.webp" width="327" height="299" alt="${esc(c.photoAlt)}">
    <div><h2>${esc(c.about[0])} <span>${esc(c.about[1])}</span></h2><ul class="facts">${c.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div></section>
  <section class="wrap" id="proyectos"><h2>${esc(c.projectsTitle)}. <span>${esc(c.projectsIntro)}</span></h2>
    <ul class="cards">${projects.slice(0, PREVIEW).map(p => card(c, p, 'h3')).join('')}</ul>
    ${projects.length > PREVIEW ? `<p class="actions"><a class="btn" href="${c.projectsPath}">${esc(c.seeAllProjects)}</a></p>` : ''}</section>
  <section class="wrap" id="experiencia"><h2>${esc(c.expTitle)}. <span>${esc(c.expIntro)}</span></h2>
    <p class="cmd" aria-hidden="true"><b>$</b> git log --graph ${esc(c.gitName)}</p>
    <ol class="log">${c.jobs.map((j, i) => commit(c, j, i)).join('')}</ol></section>
  <section class="wrap" id="recomendacion"><h2>${esc(c.recommendation.title)}. <span>${esc(c.recommendation.intro)}</span></h2>${letter(c.recommendation)}</section>
  <section class="wrap" id="herramientas"><h2>${esc(c.toolsTitle)}. <span>${esc(c.toolsIntro)}</span></h2>${notebook(c)}</section>
  <section class="wrap" id="formacion"><h2>${esc(c.eduTitle)}. <span>${esc(c.eduIntro)}</span></h2>${education(c)}</section>
  <section class="wrap" id="contacto"><h2>${esc(c.contactTitle)}</h2>
    <div class="win term">${bar(c.term.title, 'bash')}<div>
      <p class="cmd"><b>camila@coruna:~$</b> whoami</p><p>${esc(c.term.who)}</p>
      <p class="cmd"><b>camila@coruna:~$</b> cat ${esc(c.term.file)}</p><p class="ok">${esc(c.contactText)}</p>
      <p class="cmd"><b>camila@coruna:~$</b> ./${esc(c.term.run)}</p>
      <p class="actions"><a class="btn primary" href="mailto:${EMAIL}">${EMAIL}</a><button class="btn" type="button" data-copy="${EMAIL}" data-done="${esc(c.copied)}">${esc(c.copy)}</button><a class="btn" href="${LINKEDIN}">LinkedIn</a><a class="btn" href="${GITHUB}">GitHub</a><a class="btn" href="${c.pdf}" download>${esc(c.download)}</a></p></div></div></section>
`);
}

// Versión de una página para imprimir: de aquí salen los PDF (ver scripts/pdf.ps1).
function printCv(c) {
  return `<!doctype html><html lang="${c.lang}"><meta charset="utf-8"><title>${esc(c.title)}</title><style>
@page{size:A4;margin:9mm 14mm}*{box-sizing:border-box;margin:0;padding:0}
body{font:8.5pt/1.32 Arial,sans-serif;color:#0d111c}h1{font-size:21pt;line-height:1.1}
h2{font-size:10.5pt;color:#2f5fe0;border-bottom:1px solid #c3cbdb;margin:8pt 0 4pt;padding-bottom:1.5pt}
h3{font-size:9.4pt;display:flex;justify-content:space-between;margin-top:4pt}h3 span{font-weight:400;color:#4b566e;font-size:8.5pt}
h3 i{font-style:normal;font-weight:400;margin-left:4pt}ul{padding-left:11pt}.m{color:#4b566e}a{color:inherit;text-decoration:none}</style>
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
const projects = loadProjects(path.join(root, 'projects'));
for (const p of projects) copy(path.join(root, 'projects', p.slug), path.join(dist, 'proyectos', p.slug));
for (const lang of ['es', 'en']) {
  const c = JSON.parse(fs.readFileSync(path.join(root, 'content', lang + '.json'), 'utf8'));
  const write = (url, html) => { const d = path.join(dist, url); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), html); };
  write(c.path, page(c, projects));
  write(c.projectsPath, projectsPage(c, projects));
  for (const p of projects) write(c.projectsPath + p.slug, projectPage(c, p));
  fs.writeFileSync(path.join(print, lang + '.html'), printCv(c));
}
console.log('Sitio generado en dist/');
