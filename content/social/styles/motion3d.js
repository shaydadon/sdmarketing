// Real 3D (three.js): one copper ball travels through small studio sets, with soft shadows, depth of field and motion blur.
// data: hook, scenes[], end, cta, name (written on the phone, default "העסק שלכם")
// Every text of a scene may have two lines: "\n" between them, the second line gets the accent colour.
//   view 'gates'  { items[1-3] }        the ball is stopped at one gate after another: steps, delays, obstacles
//   view 'layers' { screen, button }    a phone whose page floats out in layers and snaps together. screen: site | chat | search
//                                       chat: lines[2-4], the first is the customer's, then they alternate
//   view 'home'   { items[0-3] }        an icon lands on the phone's home screen, then the items slide in with check marks
//   view 'sort'   { left{title, items[1-3]}, right{title, items[1-3]} }   blocks are sorted onto two stands
//   view 'stairs' { items[2-4] }        numbered steps, the ball bounces down them: questions, steps, tips
const fs = require('fs');
const path = require('path');
const { esc, at, logo, tag } = require('./common');
const { snap } = require('../audio');

const load = (...p) => fs.readFileSync(path.join(__dirname, ...p), 'utf8');
const INK = '#0A0A0A', PAPER = '#F1EEE7', COPPER = '#C8864F';
const LOOK = {   // background, headline, second line
  paper: [PAPER, INK, '#A85F2A'],
  copper: [COPPER, INK, '#FFFFFF'],
  ink: ['#14100D', '#F5F4F0', '#E0A063'],
};
const TONES = ['copper', 'paper', 'ink', 'paper', 'copper'];   // scene after scene; the hook is on paper
const n = (a) => (a || []).length;
const VIEWS = {
  gates: { len: (s) => 0.9 + 1.35 * n(s.items), ok: (s) => n(s.items) >= 1 && n(s.items) <= 3, need: 'items[1-3]' },
  layers: { len: () => 4.3, ok: (s) => ['site', 'chat', 'search'].includes(s.screen || 'site') && (s.screen !== 'chat' || (n(s.lines) >= 2 && n(s.lines) <= 4)), need: 'screen site | chat | search, and lines[2-4] for chat' },
  home: { len: (s) => 2.4 + 0.65 * n(s.items), ok: (s) => n(s.items) <= 3, need: 'up to 3 items' },
  sort: { len: (s) => 1.3 + 0.95 * (n(s.left.items) + n(s.right.items)), ok: (s) => [s.left, s.right].every((c) => c && c.title && n(c.items) >= 1 && n(c.items) <= 3), need: 'left and right, each { title, items[1-3] }' },
  stairs: { len: (s) => 1.3 + 0.98 * n(s.items), ok: (s) => n(s.items) >= 2 && n(s.items) <= 4, need: 'items[2-4]' },
};

const words = (text, a) => {
  let k = 0;
  return text.split('\n').map((l, j) => `<span class="ol${j ? ' l2' : ''}">${l.split(' ').map((w) => `<span class="m"><span class="w" data-keep ${at(a == null ? 0 : a + 0.07 * k++, null, a == null ? 'cut' : 'up', 0.5)}>${esc(w)}</span></span>`).join(' ')}</span>`).join('');
};

module.exports = (d, he) => {
  const fail = (m) => { throw new Error('motion3d: ' + m); };
  if (!d.hook || !d.end || !d.cta || !n(d.scenes)) fail('hook, scenes, end and cta are required');
  const count = (x) => x.split(/\s+/).length;
  let t = snap(Math.max(2.7, 0.9 + count(d.hook) * 0.36));
  const plan = [{ view: 'hook', a: 0, b: t, tone: 'paper' }];
  d.scenes.forEach((s, i) => {
    const v = VIEWS[s.view];
    if (!v) fail(`unknown view "${s.view}", use ${Object.keys(VIEWS).join(', ')}`);
    if (!v.ok(s)) fail(`${s.view} needs ${v.need}`);
    if (!s.text) fail('every scene needs a text');
    const len = snap(Math.max(v.len(s), 1.2 + count(s.text) * 0.36));
    plan.push({ ...s, a: t, b: t + len, tone: s.tone || TONES[i % TONES.length] });
    t += len;
  });
  const endAt = t, total = endAt + Math.max(3.8, 1.8 + count(d.end + ' ' + d.cta) * 0.3);
  plan.push({ view: 'end', a: endAt, b: total, tone: 'ink' });

  const events = [{ type: 'thud', at: 0.42 }];
  plan.slice(1).forEach((s) => {
    events.push({ type: 'whoosh', at: s.a + 0.2 });
    const put = (type, start, step, k) => { for (let i = 0; i < k; i++) events.push({ type, at: s.a + start + i * step }); };
    if (s.view === 'gates') put('thud', 0.85, 1.35, n(s.items));
    if (s.view === 'layers') events.push({ type: 'pop', at: s.a + 2.3 }, { type: 'tick', at: s.a + 3.2 });
    if (s.view === 'home') { events.push({ type: 'thud', at: s.a + 1.25 }); put('pop', 1.85, 0.6, n(s.items)); }
    if (s.view === 'sort') put('thud', 1.4, 0.95, n(s.left.items) + n(s.right.items));
    if (s.view === 'stairs') put('pop', 0.85, 0.98, n(s.items));
    if (s.view === 'end') put('pop', 0.55, 0.38, 3);
  });

  const head = (text, s, i) => {
    const [, c1, c2] = LOOK[s.tone];
    return `<h2 class="cap" style="color:${c1};--l2:${c2}" data-fit="${i ? '124,72,330' : '156,90,420'}" data-read data-keep ${at(i ? s.a + 0.28 : 0, s.b + 0.12, 'cut')}>${words(text, i ? s.a + 0.28 : null)}</h2>`;
  };
  const input = {
    he, draft: !!process.env.DRAFT, name: d.name || (he ? 'העסק שלכם' : 'Your business'), add: he ? 'הוספה למסך הבית' : 'Add to Home Screen',
    plan: plan.map((s) => ({ ...s, bg: LOOK[s.tone][0] })),
  };
  const inkTag = (s) => s.tone === 'ink';
  return {
    font: 'Heebo:wght@500;700;900',
    family: 'Heebo',
    total,
    events,
    css: `body{background:${PAPER}}
#gl{position:absolute;inset:0;width:1080px;height:1920px}
.cap{position:absolute;top:226px;left:72px;right:72px;text-align:center;font-weight:900;line-height:1.08;letter-spacing:-.03em}.w,.m{display:inline-block}.l2{color:var(--l2)}
.btag.lt{background:#F5F4F0;color:#0A0A0A}
.fin{position:absolute;left:72px;right:72px;top:960px;text-align:center;color:#F5F4F0;--l2:#E0A063}.fin h1{font-weight:900;line-height:1.1;letter-spacing:-.03em}.fin .u{font-size:52px;font-weight:700;margin-top:44px}.fin .logo{margin-top:64px}`,
    body: `<canvas id="gl" width="1080" height="1920"></canvas>
${plan.slice(0, -1).map((s) => tag(s.a ? s.a + 0.2 : 0, s.b + 0.2).replace('class="btag"', `class="btag${inkTag(s) ? ' lt' : ''}"`)).join('')}
${[d.hook, ...d.scenes.map((s) => s.text)].map((x, i) => head(x, plan[i], i)).join('')}
<div class="fin" ${at(endAt + 0.45, null, 'cut')}><h1 data-fit="128,76,420" data-read data-keep ${at(endAt + 0.45, null, 'cut')}>${words(d.end, endAt + 0.45)}</h1><div class="u" data-read data-keep ${at(endAt + 1.1, null, 'up')}>${esc(d.cta)}</div>${logo()}</div>`,
    extra: `${load('..', 'vendor', 'three.min.js')}\nwindow.S3=${JSON.stringify(input).replace(/</g, '\\u003c')};\n${load('motion3d.scene.js')}`,
  };
};
