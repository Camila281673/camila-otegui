// Dibuja las portadas de los proyectos (escenas isométricas) en .print/portada-*.svg
const fs = require('fs'), path = require('path');
const W = 1600, H = 1000, C30 = Math.cos(Math.PI / 6);
const PAL = { bg: '#141a29', ground: '#1c2a52', blue: '#5f8dfa', amber: '#ffb648', mint: '#69d9a5', slate: '#394b7d', white: '#e8edf9' };

const shade = (hex, k) => '#' + [1, 3, 5].map(i => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(Math.max(0, Math.min(255, k < 1 ? v * k : v + (255 - v) * (k - 1)))).toString(16).padStart(2, '0');
}).join('');

function scene(scale, ox, oy) {
  const out = [];
  const p = (x, y, z = 0) => [ox + (x - y) * C30 * scale, oy + ((x + y) / 2 - z) * scale];
  const f = a => a.map(n => n.toFixed(1)).join(',');
  const poly = (pts, fill, extra = '') => out.push(`<polygon points="${pts.map(q => f(p(...q))).join(' ')}" fill="${fill}" ${extra}/>`);
  const s = {
    out, p, poly,
    top: (x, y, z, w, d, c, e) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c, e),
    right: (x, y, z, d, h, c, e) => poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], c, e),
    left: (x, y, z, w, h, c, e) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], c, e),
    box(x, y, z, w, d, h, c) {
      s.left(x, y + d, z, w, h, shade(c, .78)); s.right(x + w, y, z, d, h, shade(c, .56)); s.top(x, y, z + h, w, d, shade(c, 1.12));
    },
    line: (a, b, c, w, e = '') => { const [q, r] = [p(...a), p(...b)]; out.push(`<line x1="${q[0]}" y1="${q[1]}" x2="${r[0]}" y2="${r[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`); },
    raw: t => out.push(t)
  };
  return s;
}

const frame = (glow, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><radialGradient id="g" cx="50%" cy="48%" r="62%"><stop offset="0" stop-color="${glow}"/><stop offset="1" stop-color="${PAL.bg}"/></radialGradient>
<radialGradient id="a"><stop offset="0" stop-color="${PAL.amber}" stop-opacity=".5"/><stop offset="1" stop-color="${PAL.amber}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>${body}</svg>`;

// 1. Terminal de carga: cada pila de contenedores es una semana; la ámbar es la que se predice.
function carga() {
  const s = scene(37, 688, 172);
  s.box(0, 0, -1, 24, 17, 1, PAL.ground);
  // pista
  s.top(6, 7.4, 0, 18, 6.2, '#1b2338');
  for (let x = 7; x < 23.5; x += 2.2) s.top(x, 13.9, 0, 1.2, .18, '#8391ad');
  // nave
  s.box(.8, 4.2, 0, 4, 12, 3.6, PAL.slate);
  for (let i = 0; i < 4; i++) s.top(1.5, 5 + i * 2.8, 3.6, 2.6, 1.9, '#5f8dfa');
  for (let i = 0; i < 4; i++) {
    s.right(4.8, 4.9 + i * 2.8, 0, 2, 2.3, i === 0 ? PAL.amber : '#141a29');
    if (i !== 0) for (let k = 1; k < 4; k++) s.line([4.8, 5 + i * 2.8, k * .57], [4.8, 6.8 + i * 2.8, k * .57], '#33405f', 2);
  }
  // pilas = barras
  const cont = (x, y, z, c) => {
    s.box(x, y, z, 1.75, 2.6, 1, c);
    for (let k = 1; k < 6; k++) s.line([x + 1.75, y + k * .433, z + .14], [x + 1.75, y + k * .433, z + .86], shade(c, .42), 2.5);
    s.line([x + .875, y + 2.6, z + .1], [x + .875, y + 2.6, z + .9], shade(c, .55), 2.5);
  };
  const ax = 5.7 + 7 * 2.25;
  const [gx, gy] = s.p(ax + .9, 2.5, 3);
  s.raw(`<circle cx="${gx}" cy="${gy}" r="270" fill="url(#a)"/>`);
  [2, 3, 2, 4, 3, 4, 3].forEach((n, i) => { for (let k = 0; k < n; k++) cont(5.7 + i * 2.25, 1.2, k, k % 2 ? PAL.blue : shade(PAL.blue, .86)); });
  for (let k = 0; k < 5; k++) cont(ax, 1.2, k, k % 2 ? PAL.amber : shade(PAL.amber, .92));
  // cota superior
  const d = 'stroke-dasharray="10 11"', z0 = 5, z1 = 6.5, x1 = ax + 1.75, y1 = 3.8;
  [[ax, y1], [x1, y1], [x1, 1.2]].forEach(([x, y]) => s.line([x, y, z0], [x, y, z1], PAL.amber, 4, d));
  s.poly([[ax, 1.2, z1], [x1, 1.2, z1], [x1, y1, z1], [ax, y1, z1]], PAL.amber, `fill-opacity=".16" stroke="${PAL.amber}" stroke-width="4" ${d}`);
  // avión
  const Y = 10.5, Z = 1.35;
  s.poly([[9, Y - 4.2, 0], [11, Y - 4.2, 0], [14.6, Y, 0], [11, Y + 4.6, 0], [9, Y + 4.6, 0], [11, Y, 0]], '#0d111c', 'opacity=".45"');
  s.line([8.2, Y, .1], [19, Y, .1], '#0d111c', 45, 'opacity=".45"');
  s.poly([[11.4, Y - .3, Z], [14.6, Y - .3, Z], [11, Y - 5.2, Z + .3], [9.7, Y - 5.2, Z + .3]], '#aebbdc');
  s.poly([[7.2, Y, Z + .5], [8.8, Y, Z + .5], [7.4, Y - 2.1, Z + .8], [6.5, Y - 2.1, Z + .8]], '#aebbdc');
  s.line([8, Y, Z], [19, Y, Z], '#93a2c8', 67);
  s.line([8, Y, Z + .14], [19, Y, Z + .14], PAL.white, 54);
  s.line([9.2, Y + .75, Z + .05], [18.2, Y + .75, Z + .05], PAL.blue, 9);
  s.poly([[6.9, Y, Z + .7], [9.8, Y, Z + .7], [7.7, Y, Z + 3.5], [6.3, Y, Z + 3.5]], PAL.blue);
  s.poly([[19, Y + .2, Z + .75], [19.55, Y + .2, Z + .55], [19.5, Y + .75, Z + .4], [18.9, Y + .75, Z + .6]], '#1d2538');
  s.line([12.6, Y + 2.3, Z - .35], [13.9, Y + 2.3, Z - .35], PAL.slate, 28);
  s.line([13.7, Y + 2.3, Z - .35], [14, Y + 2.3, Z - .35], '#8fa0c8', 28);
  s.poly([[11.2, Y + .5, Z - .1], [14.8, Y + .5, Z - .1], [11, Y + 5.4, Z + .2], [9.6, Y + 5.4, Z + .2]], '#cfd8ee');
  s.poly([[7, Y + .3, Z + .5], [8.7, Y + .3, Z + .5], [7.2, Y + 2.4, Z + .7], [6.3, Y + 2.4, Z + .7]], '#cfd8ee');
  // carros de carga
  [[15.5, 14.8, PAL.amber], [17.6, 14.8, PAL.blue], [19.7, 14.8, PAL.blue]].forEach(([x, y, c]) => { s.box(x, y, .1, 1.7, 1.2, .25, '#8391ad'); s.box(x + .15, y + .1, .35, 1.4, 1, .85, c); });
  s.box(21.8, 14.8, .1, 1.3, 1.2, .6, PAL.mint); s.box(21.8, 14.9, .7, .65, 1, .6, PAL.mint);
  return frame('#26365f', s.out.join(''));
}

// 2. Manzana de hoteles: casi todos a oscuras; se enciende el que conviene llamar primero.
function hoteles() {
  const s = scene(37.5, 800, 272);
  s.box(-1, -1, -1, 19, 19, 1, PAL.ground);
  [5, 11].forEach(k => { s.top(k, -1, 0, 1.4, 19, '#182036'); s.top(-1, k, 0, 19, 1.4, '#182036'); });
  for (let k = -.6; k < 17.5; k += 1.5) [5.65, 11.65].forEach(r => { s.top(r, k, 0, .1, .7, '#66759a'); s.top(k, r, 0, .7, .1, '#66759a'); });
  const tree = (x, y) => { s.box(x + .2, y + .2, 0, .2, .2, .5, '#5b4a3a'); s.box(x, y, .5, .6, .6, .8, '#3f8f73'); };
  const hotel = (x, y, w, d, n, c, lit, win) => {
    const fh = 1.05, h = n * fh + .5;
    s.box(x, y, 0, w, d, h, c);
    const on = (a, b) => lit ? ((a * 7 + b * 5) % 9 !== 0) : ((a * 5 + b * 3 + n) % 11 === 0 && win);
    const cols = Math.round(w / .85), cw = w / cols;
    for (let r = 1; r < n; r++) for (let k = 0; k < cols; k++) {
      s.left(x + k * cw + .2, y + d, r * fh + .3, cw - .4, .55, on(r, k) ? (lit ? '#fff1cf' : '#9dbbff') : shade(c, .42));
      s.right(x + w, y + k * (d / cols) + .2, r * fh + .3, d / cols - .4, .55, on(r, k + 3) ? (lit ? '#ffe2a3' : '#7ba4ff') : shade(c, .33));
    }
    s.left(x + w / 2 - .5, y + d, 0, 1, .95, lit ? '#fff1cf' : shade(c, .35));
    s.right(x + w, y + d / 2 - .5, 0, 1, .95, lit ? '#ffe2a3' : shade(c, .28));
    s.top(x + .25, y + .25, h, w - .5, d - .5, shade(c, .85));
    s.box(x + .5, y + .5, h, 1.1, 1, .5, c);
    return h;
  };
  const S = PAL.slate, B = '#4a6bb8';
  // de atrás hacia adelante
  const items = [
    [0, 0, 4.2, 4.2, 5, S, 0, 1], [7.1, 0, 3.4, 4, 7, B, 0, 1], [13, .2, 4, 3.8, 4, S, 0, 0], [.2, 7.1, 3.8, 3.4, 6, S, 0, 0],
    [7, 7, 3.5, 3.5, 6, PAL.amber, 1], [13.1, 7.3, 3.8, 3, 3, B, 0, 1], [0, 13.2, 4.2, 3.7, 3, B, 0, 1], [7.2, 13.3, 3.4, 3.6, 2, S, 0, 0], [13.2, 13.2, 3.7, 3.7, 2, S, 0, 1]
  ].map(a => [a[0] + a[1] + (a[2] + a[3]) / 2, () => a[6] ? principal(a) : hotel(...a)])
    .concat([[4.3, 6.5], [6.5, 4.3], [4.3, 12.45], [12.45, 4.3], [12.5, 17.2], [17.2, 12.5], [4.4, 17.2], [17.2, 4.4], [10.7, 17.2], [17.2, 10.7]].map(t => [t[0] + t[1] + .6, () => tree(...t)]))
    .sort((a, b) => a[0] - b[0]);
  let h;
  function principal(a) {
    const [gx, gy] = s.p(8.8, 8.8, 4);
    s.raw(`<circle cx="${gx}" cy="${gy}" r="290" fill="url(#a)"/>`);
    s.top(6.6, 6.6, .01, 4.2, 4.2, PAL.amber, 'opacity=".35"');
    h = hotel(...a);
    const [tx, ty] = s.p(7.12, 10.5, h + .12);
    s.raw(`<text transform="matrix(${C30} .5 0 1 ${tx} ${ty})" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="42" textLength="121" lengthAdjust="spacingAndGlyphs" fill="#fff">HOTEL</text>`);
  }
  items.forEach(i => i[1]());
  // globo con teléfono
  const [bx, by] = s.p(8.75, 8.75, h + 2.9);
  s.raw(`<g transform="translate(${bx} ${by})"><path d="M-62-62H62a24 24 0 0 1 24 24V30a24 24 0 0 1-24 24H22L0 84-22 54H-62A24 24 0 0 1-86 30V-38A24 24 0 0 1-62-62Z" fill="#fff"/>
<path transform="translate(-41 -45) scale(3.4)" fill="#2f5fe0" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z"/></g>`);
  return frame('#26365f', s.out.join(''));
}

const dir = path.join(__dirname, '..', '.print');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'portada-prediccion-demanda.svg'), carga());
fs.writeFileSync(path.join(dir, 'portada-copilot-hoteles.svg'), hoteles());
