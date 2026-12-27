// Real 3D (three.js): a phone that spins between scenes, labels flying around it, columns that build up, the logo at the end.
// data: hook, scenes[{ text, view, ... }], end, cta
//   view 'phone'   { screen, labels[0-3] }  screen: app | store | install | site | home | chat | search | list | form
//   view 'compare' { left{title, items[1-3]}, right{title, items[1-3]} }   right is the recommended side
//   view 'card'    { title }                 the article as a floating card
// hookScreen: the phone's screen during the hook (default app). name: what is written on the phone's screens.
const fs = require('fs');
const path = require('path');
const { esc, read, at, logo, tag } = require('./common');

const THREE_SRC = fs.readFileSync(path.join(__dirname, '..', 'vendor', 'three.min.js'), 'utf8');
const SCENE_SRC = fs.readFileSync(path.join(__dirname, 'motion3d.scene.js'), 'utf8');
const VIEWS = ['phone', 'compare', 'card'];
const SCREENS = ['app', 'store', 'install', 'site', 'home', 'chat', 'search', 'list', 'form'];

/** Words that land one after another. The first scene starts complete, so the cover frame has its text. */
const words = (text, a) => {
  let k = 0;
  return text.split('\n').map((l) => `<span class="ol">${l.split(' ').map((w) => `<span class="w" data-keep ${at(a == null ? 0 : a + 0.09 * k++, null, a == null ? 'cut' : 'pop', 0.4)}>${esc(w)}</span>`).join(' ')}</span>`).join('');
};

module.exports = (d, he) => {
  const fail = (m) => { throw new Error('motion3d: ' + m); };
  if (!d.hook || !d.end || !d.cta || !(d.scenes || []).length) fail('hook, scenes, end and cta are required');
  let t = Math.max(2.2, read(d.hook));
  const plan = [{ view: 'phone', screen: d.hookScreen || 'app', labels: [], a: 0, b: t }];
  for (const s of d.scenes) {
    if (!VIEWS.includes(s.view)) fail(`unknown view "${s.view}"`);
    const screen = s.screen || 'site';
    if (s.view === 'phone' && !SCREENS.includes(screen)) fail(`unknown screen "${screen}"`);
    const labels = s.labels || [];
    if (labels.length > 3) fail('up to 3 labels in a scene');
    if (s.view === 'compare' && ![s.left, s.right].every((c) => c && c.title && c.items && c.items.length && c.items.length < 4)) fail('compare needs left and right, each with a title and 1-3 items');
    if (s.view === 'card' && !s.title) fail('card needs a title');
    const extra = s.view === 'compare' ? [s.left.title, s.right.title, ...s.left.items, ...s.right.items] : s.view === 'card' ? [] : labels;
    const len = 0.6 + read(s.text, ...extra) * (extra.length > 3 ? 0.85 : 1);
    plan.push({ ...s, screen, labels, a: t, b: t + len });
    t += len;
  }
  const endAt = t;
  const total = endAt + read(d.end, d.cta) + 1.6;
  const events = [{ type: 'whoosh', at: 0.3 }, { type: 'whoosh', at: endAt + 0.2 }, { type: 'pop', at: endAt + 0.9 }];
  plan.slice(1).forEach((s) => {
    events.push({ type: 'whoosh', at: s.a + 0.2 });
    (s.labels || []).forEach((_, i) => events.push({ type: 'pop', at: s.a + 0.95 + i * 0.5 }));
    if (s.view === 'compare') [0, 1, 2].forEach((i) => events.push({ type: 'tick', at: s.a + 0.8 + i * 0.5 }));
  });
  const head = (text, s, i) => `<h2 class="cap" data-fit="${i ? '112,68,330' : '150,90,420'}" data-read data-keep ${at(s.a + (i ? 0.25 : 0), s.b, 'cut')}>${words(text, i ? s.a + 0.25 : null)}</h2>`;
  const input = { plan, endAt, total, he, name: d.name || 'העסק שלכם', labels: { add: he ? 'הוספה למסך הבית' : 'Add to Home Screen', store: he ? 'חנות אפליקציות' : 'App store', wait: he ? 'ממתין לאישור' : 'Waiting for review' } };
  if (!d.name && !he) input.name = 'Your business';
  return {
    font: 'Rubik:wght@500;700;900',
    family: 'Rubik',
    total,
    events,
    css: `body{background:radial-gradient(900px 900px at 50% 58%,#5a3a22 0,#2a1b12 45%,#0A0A0A 100%);color:#F5F4F0}
#gl{position:absolute;inset:0;width:1080px;height:1920px}
.cap{position:absolute;top:218px;left:72px;right:72px;text-align:center;font-weight:900;line-height:1.1;letter-spacing:-.02em;text-shadow:0 6px 40px #000a}.w{display:inline-block}
.btag{background:#F5F4F0;color:#0A0A0A}
.fin{position:absolute;left:72px;right:72px;top:900px;text-align:center}.fin h1{font-weight:900;line-height:1.14;letter-spacing:-.02em}.fin .u{font-size:50px;font-weight:700;color:#D9A57A;margin-top:46px}.fin .logo{margin-top:60px}
.sh{position:absolute;inset:0;background:linear-gradient(#0A0A0Acc,#0A0A0A00 32%,#0A0A0A00 78%,#0A0A0Acc)}`,
    body: `<canvas id="gl" width="1080" height="1920"></canvas><div class="sh"></div>${tag(0, endAt)}${[d.hook, ...d.scenes.map((s) => s.text)].map((x, i) => head(x, plan[i], i)).join('')}
<div class="fin" ${at(endAt + 0.5, null, 'cut')}><h1 data-fit="124,76,420" data-read data-keep ${at(endAt + 0.5, null, 'cut')}>${words(d.end, endAt + 0.5)}</h1><div class="u" data-read data-keep ${at(endAt + 1.2, null, 'up')}>${esc(d.cta)}</div>${logo()}</div>`,
    extra: `${THREE_SRC}\nwindow.S3=${JSON.stringify(input).replace(/</g, '\\u003c')};\n${SCENE_SRC}`,
  };
};
