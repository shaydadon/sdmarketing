// Renders reel scripts (from build-reels.py) into 1080x1920 MP4s with motion design and sound.
//   node content/social/render-reel.js <out-dir> <reel.json> [<reel.json> ...]
// Every frame is drawn from a pure render(t) (content/social/motion.js) and screenshotted at 30 fps.
// Needs playwright (NODE_PATH=e2e/node_modules), ffmpeg and python3.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { addSound, snap } = require('./audio.js');
const { render: renderStyle } = require('./render-style.js');

const FPS = 30;
const LOOP = 0.45;                                        // paper wipes back to the opening frame
const W = { wiper: 0.7, lift: 0.8, deck: 0.8, paper: 0.8 };  // transition length
const IN = { wiper: 0.35, lift: 0.35, deck: 0.2, paper: 0.48 }; // next scene's content starts this far into it
const GLOW = { hook: [22, 28], list: [72, 40], qa: [30, 58], cta: [50, 40] };
const MOTION = fs.readFileSync(path.join(__dirname, 'motion.js'), 'utf8');
const LOGO = '<svg viewBox="0 0 24 24"><rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg>';
const TICK = '<svg viewBox="0 0 24 24"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function baseDuration(s) {
  if (s.type === 'hook') return 2.9;
  if (s.type === 'list') return 0.7 + 1.5 * s.items.length + 1.2;
  if (s.type === 'qa') return Math.min(7, Math.max(5, 3.6 + s.a.length / 55));
  return 4.4;
}
function transition(a, b) {
  if (b.type === 'cta') return 'paper';
  if (a.type === 'qa' && b.type === 'qa') return 'deck';
  if (a.type === 'hook' && b.type === 'qa') return 'lift';
  return 'wiper';
}

/** Scene timing (seconds) and the sound events that go with it. */
function plan(reel) {
  const S = reel.scenes.map((s) => ({ ...s }));
  const events = [];
  let start = 0;
  S.forEach((s, i) => {
    s.start = start;
    if (i === 0) s.vis = 0;
    s.end = start + snap(baseDuration(s)) + (i === S.length - 1 ? LOOP : 0);
    if (s.type === 'list') s.items.forEach((_, k) => events.push({ type: 'tick', at: s.start + 0.7 + 1.5 * k + 0.2 }));
    if (s.type === 'cta') events.push({ type: 'pop', at: s.start + 1.25 });
    const n = S[i + 1];
    if (n) {
      const ty = transition(s, n);
      s.out = { type: ty, t0: s.end - W[ty], W: W[ty] };
      n.inType = ty;
      n.vis = s.end - W[ty];
      start = n.vis + IN[ty];
      events.push({ type: 'whoosh', at: s.end - W[ty] / 2 });
    }
  });
  const total = S[S.length - 1].end;
  events.push({ type: 'whoosh', at: total - LOOP / 2 });
  return { S, total, events, segs: S.map((s, i) => [s.vis, i === S.length - 1 ? s.end - LOOP : s.end]) };
}

const eb = (text) => `<div class="eb"><span class="dash"></span><span class="etx">${text}</span></div>`;
const brand = (cls) => `<div class="brand ${cls}"><span class="mk">${LOGO}</span><span><b>SD</b><small>marketing</small></span></div>`;
const prog = (n, cls) => `<div class="prog ${cls}">${'<i><b></b></i>'.repeat(n)}</div>`;

function sceneHtml(s, i, n) {
  if (s.type === 'hook') return `<section class="scene" id="s${i}"><div class="box">${eb(s.eyebrow)}
    <h1 class="ttl" data-fit="96,72,5,560" data-split="lines">${s.title}</h1>${s.sub ? `<p class="sub" data-split="words">${s.sub}</p>` : ''}</div></section>`;
  if (s.type === 'list') return `<section class="scene" id="s${i}"><div class="box">${eb(s.eyebrow)}
    <h2 data-split="lines">${s.title}</h2><ul class="steps">${s.items.map((x) => `<li><span class="ck">${TICK}</span><span class="tx" data-split="lines">${x}</span></li>`).join('')}</ul></div></section>`;
  if (s.type === 'qa') return `<section class="scene" id="s${i}"><div class="box">${eb(`<bdi dir="ltr">${s.i} / ${s.of}</bdi>`)}
    <div class="card"><span class="edge"></span><p class="q" data-split="lines">${s.q}</p><p class="ans" data-split="lines">${s.a}</p></div></div></section>`;
  const img = s.cover ? `<div class="cover"><img src="data:image/webp;base64,${fs.readFileSync(s.cover).toString('base64')}" alt=""><i class="sheen"></i></div>` : '';
  return `<section class="scene cta" id="s${i}">${brand('dark')}${prog(n, 'dark')}<div class="box">${img}${eb(s.eyebrow)}
    <h1 class="ttl" data-split="lines">${s.title}</h1><span class="pill"><span class="lb">${s.url}&nbsp;&nbsp;${'→'}</span><i class="sheen"></i></span></div></section>`;
}

function html(reel, plan) {
  const he = reel.lang === 'he';
  const n = plan.S.length;
  return `<!doctype html><html lang="${reel.lang}" dir="${he ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800;900&family=IBM+Plex+Mono:wght@500;600&display=block');
:root{--ink:#0A0A0A;--paper:#F5F4F0;--acc:#C8864F;--acc2:#D9A57A;--base:#fff;--accT:#D9A57A}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--ink)}
body{font-family:Heebo,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.stage{position:fixed;inset:0;overflow:hidden}
#grid{position:absolute;inset:-100px;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:90px 90px}
#glow{position:absolute;inset:0}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,.55))}
.brand{position:absolute;top:96px;${he ? 'right:140px' : 'left:72px'};display:flex;align-items:center;gap:14px;direction:ltr;font-weight:900;font-size:36px;letter-spacing:-.02em;z-index:3}
.brand small{font-weight:500;color:#9A9893;font-size:36px}
.brand.dark{color:var(--ink)}.brand.dark small{color:#6E6C68}
.mk{width:56px;height:56px;border:2px solid var(--acc);border-radius:14px;display:grid;place-items:center}
.mk svg{width:30px;height:30px;fill:var(--acc)}
.prog{position:absolute;top:186px;left:72px;width:868px;height:6px;display:flex;gap:8px;z-index:3}
.prog i{flex:1;height:100%;background:rgba(255,255,255,.12);border-radius:3px;overflow:hidden}
.prog.dark i{background:rgba(10,10,10,.12)}
.prog b{display:block;height:100%;background:var(--acc);transform-origin:${he ? 'right' : 'left'};transform:scaleX(0)}
.scene{position:absolute;inset:0;visibility:hidden;z-index:4}
.box{position:absolute;left:72px;top:220px;width:868px;height:1360px;display:flex;flex-direction:column;justify-content:center;padding-bottom:40px}
.eb{display:flex;align-items:center;gap:18px;font-weight:600;font-size:34px;color:var(--acc2);margin-bottom:34px}
.dash{width:40px;height:4px;background:var(--acc);transform-origin:${he ? 'right' : 'left'}}
.etx{display:inline-block}
.ln{display:block;overflow:hidden;padding-bottom:.14em;margin-bottom:-.14em}
.li{display:inline-block;will-change:transform}
.acc{background:linear-gradient(90deg,${he ? 'var(--base) 50%,var(--accT) 50%' : 'var(--accT) 50%,var(--base) 50%'});background-size:200% 100%;background-position-x:${he ? '0%' : '100%'};-webkit-background-clip:text;background-clip:text;color:transparent}
.ttl{font-weight:800;line-height:1.04;letter-spacing:-.03em}
.sub{font-size:44px;line-height:1.38;color:#DAD7D0;margin-top:44px}
.wr{display:inline-block}
h2{font-weight:800;font-size:80px;line-height:1.05;letter-spacing:-.03em}
.steps{list-style:none;margin-top:64px;display:grid;gap:44px;position:relative}
.steps li{display:flex;align-items:flex-start;gap:30px;font-size:46px;font-weight:600;line-height:1.25;position:relative}
.ck{flex:none;width:56px;height:56px;border-radius:50%;background:var(--acc);display:grid;place-items:center;margin-top:2px;position:relative;z-index:1}
.ck svg{width:32px;height:32px;fill:none;stroke:var(--ink);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.ck path{stroke-dasharray:1;stroke-dashoffset:1}
.spine{position:absolute;width:3px;background:rgba(200,134,79,.45);transform-origin:top;transform:scaleY(0)}
.card{position:relative;background:#151515;border:1px solid rgba(255,255,255,.08);border-radius:28px;padding:52px 52px 56px}
.edge{position:absolute;top:28px;bottom:28px;${he ? 'right' : 'left'}:0;width:4px;background:var(--acc);transform-origin:top;transform:scaleY(0)}
.q{font-weight:800;font-size:56px;line-height:1.15;letter-spacing:-.02em;color:var(--acc2)}
.ans{font-size:46px;line-height:1.42;color:#ECEAE4;margin-top:36px}
.cta{background:var(--paper);color:var(--ink);--base:var(--ink);--accT:#9C5F2E}
.cta .eb{color:#6E6C68}
.cta .ttl{font-size:84px}
.cover{position:relative;width:868px;height:456px;border-radius:24px;overflow:hidden;margin-bottom:64px;box-shadow:0 30px 60px rgba(10,10,10,.18)}
.cover img{width:100%;height:100%;object-fit:cover;display:block}
.pill{position:relative;margin-top:56px;align-self:flex-start;height:84px;border-radius:42px;background:var(--ink);color:var(--paper);overflow:hidden;white-space:nowrap;display:flex;align-items:center;font-weight:700;font-size:36px;direction:ltr}
.pill .lb{padding:0 46px;display:block}
.sheen{position:absolute;top:0;bottom:0;width:120px;left:-140px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent)}
#wiper{position:absolute;top:220px;height:1340px;width:4px;background:var(--acc);box-shadow:0 0 40px rgba(200,134,79,.45);opacity:0;z-index:5}
</style></head><body><div class="stage">
<div id="grid"></div><div id="glow"></div><div class="vig"></div>
${brand('light')}${prog(n, 'light')}
${plan.S.map((s, i) => sceneHtml(s, i, n)).join('\n')}
<div id="wiper"></div>
</div><script>${MOTION}</script><script>
const S = ${JSON.stringify(plan.S.map(({ cover, ...s }) => s))};
const TOTAL = ${plan.total}, LOOP = ${LOOP}, SEGS = ${JSON.stringify(plan.segs)}, GLOW = ${JSON.stringify(GLOW)};
const { P, E, L, D, clamp } = M;
const sec = S.map((s, i) => document.getElementById('s' + i));
window.init = () => {
  M.prepare();
  // the spine that joins consecutive check circles
  document.querySelectorAll('.steps').forEach((ul) => {
    const cks = [...ul.querySelectorAll('.ck')];
    for (let k = 1; k < cks.length; k++) {
      const a = cks[k - 1], b = cks[k];
      const sp = document.createElement('span');
      sp.className = 'spine';
      const ax = a.offsetParent === ul ? 0 : a.parentElement.offsetLeft;
      sp.style.left = (a.parentElement.offsetLeft + a.offsetLeft + 26.5) + 'px';
      sp.style.top = (a.parentElement.offsetTop + a.offsetTop + 56) + 'px';
      sp.style.height = (b.parentElement.offsetTop + b.offsetTop - (a.parentElement.offsetTop + a.offsetTop + 56)) + 'px';
      ul.appendChild(sp);
    }
  });
};
function scene(i, t, loopState) {
  const s = S[i], el = sec[i], box = el.querySelector('.box');
  const first = i === 0;
  const shown = loopState ? first || s.type === 'cta' : t >= s.vis && t <= s.end + 0.001;
  el.style.visibility = shown ? 'visible' : 'hidden';
  if (!shown) return;
  if (loopState && first) t = 0;                            // the loop ends on the opening frame
  el.style.clipPath = 'none'; box.style.transform = ''; box.style.opacity = 1;
  const out = s.out && !loopState ? s.out : null;
  const q = out ? P(t, out.t0, out.W, E.IO) : 0;
  const ebEl = box.querySelector('.eb');
  M.eyebrow(ebEl, t, first ? -2 : s.start);
  if (s.type === 'hook') {
    const ttl = box.querySelector('.ttl'), sub = box.querySelector('.sub');
    const exit = out && out.type === 'lift' ? out.t0 : null;
    M.lines(ttl, t, first ? -2 : s.start + 0.15, exit);
    M.accent(ttl, t, first ? -2 : s.start + 0.6);
    if (sub) { M.words(sub, t, first ? 0.3 : s.start + 0.9); if (exit !== null) sub.style.opacity = 1 - P(t, exit, 0.3, E.IN); else sub.style.opacity = 1; }
    if (exit !== null) ebEl.style.opacity = 1 - P(t, exit, 0.4, E.IN); else ebEl.style.opacity = 1;
    box.style.transform = 'translateY(' + (-8 * clamp((t - 1.6) / Math.max(1, s.end - 1.6))) + 'px)';
  }
  if (s.type === 'list') {
    M.lines(box.querySelector('h2'), t, s.start + 0.1);
    const lis = [...box.querySelectorAll('.steps li')];
    const at = (k) => s.start + 0.7 + 1.5 * k;
    const last = at(lis.length - 1);
    lis.forEach((li, k) => {
      M.check(li, t, at(k));
      let o = 1;
      if (k < lis.length - 1) o = L(1, 0.55, P(t, at(k + 1), 0.4)) ;
      o = L(o, 1, P(t, last + 1, 0.4));
      li.querySelector('.tx').style.opacity = o;
    });
    box.querySelectorAll('.spine').forEach((sp, k) => { sp.style.transform = 'scaleY(' + P(t, at(k + 1) - 0.25, 0.4, E.IO) + ')'; });
  }
  if (s.type === 'qa') {
    const card = box.querySelector('.card');
    const p = P(t, s.start, 0.7, E.OUT);
    if (s.inType === 'deck') {
      card.style.clipPath = 'none';
      card.style.transform = 'translateX(' + (-D * 140 * (1 - p)) + 'px) rotate(' + (-D * 2 * (1 - p)) + 'deg)';
      card.style.opacity = p; card.style.filter = '';
    } else {
      card.style.clipPath = 'inset(0 0 ' + (100 * (1 - p)) + '% 0 round 28px)';
      card.style.transform = 'translateY(' + (24 * (1 - p)) + 'px)'; card.style.opacity = 1; card.style.filter = '';
    }
    M.lines(box.querySelector('.q'), t, s.start + 0.25);
    M.lines(box.querySelector('.ans'), t, s.start + 0.8, null, 0.12);
    box.querySelector('.edge').style.transform = 'scaleY(' + P(t, s.start + 0.8, 1.2, E.IO) + ')';
    if (out && out.type === 'deck') {
      const o = P(t, out.t0, 0.5, E.IN);
      card.style.transform += ' translateY(' + (-30 * o) + 'px) scale(' + (1 - 0.06 * o) + ')';
      card.style.opacity = (s.inType === 'deck' ? p : 1) * (1 - o); card.style.filter = 'blur(' + (6 * o) + 'px)';
      ebEl.style.opacity = 1 - o;
    } else ebEl.style.opacity = 1;
  }
  if (s.type === 'cta') {
    if (loopState) el.style.clipPath = 'inset(' + (100 * P(t, TOTAL - LOOP, LOOP, E.IO)) + '% 0 0 0)';
    else el.style.clipPath = 'inset(' + (100 * (1 - P(t, s.vis, 0.8, E.IO))) + '% 0 0 0)';
    const cover = box.querySelector('.cover');
    if (cover) {
      const p = P(t, s.start, 1.1, E.OUT);
      cover.style.clipPath = 'inset(' + (8 * (1 - p)) + '% round 24px)';
      cover.style.opacity = clamp(p * 2);
      const drift = 0.035 * clamp((t - s.start - 1.1) / Math.max(1, s.end - s.start - 1.1));
      cover.querySelector('img').style.transform = 'scale(' + (L(1.18, 1, p) + drift) + ')';
      cover.querySelector('.sheen').style.left = L(-140, 1000, P(t, s.start + 1.0, 1.1, E.IO)) + 'px';
    }
    M.eyebrow(ebEl, t, s.start + 0.4);
    const ttl = box.querySelector('.ttl');
    M.lines(ttl, t, s.start + 0.5);
    M.accent(ttl, t, s.start + 1.0);
    const pill = box.querySelector('.pill');
    M.pill(pill, t, s.start + 1.2);
    pill.querySelector('.sheen').style.left = L(-140, +pill.dataset.w + 20, P(t, s.start + 2.6, 0.9, E.IO)) + 'px';
  }
  // outgoing transitions
  if (out && out.type === 'wiper') {
    const x = D > 0 ? L(72, 940, q) : L(940, 72, q);
    el.style.clipPath = t >= out.t0 ? (D > 0 ? 'inset(0 0 0 ' + x + 'px)' : 'inset(0 ' + (1080 - x) + 'px 0 0)') : 'none';
  }
  if (out && out.type === 'paper') box.style.transform = 'translateY(' + (-120 * q) + 'px)';
}
window.render = (t) => {
  const loopState = t >= TOTAL - LOOP;
  let sf = 0, glow = GLOW[S[0].type];
  S.forEach((s, i) => {
    if (i === 0) return;
    const p = P(t, s.vis, 0.8, E.IO), g = P(t, s.vis, 1.2, E.IO);
    sf += p;
    const a = GLOW[s.type];
    glow = [L(glow[0], a[0], g), L(glow[1], a[1], g)];
  });
  if (loopState) { sf = 0; glow = GLOW[S[0].type]; }
  M.background(loopState ? 0 : t, sf, glow);
  M.progress(t, SEGS, loopState);
  S.forEach((_, i) => scene(i, t, loopState));
  // the wiper bar
  const wp = document.getElementById('wiper');
  const w = S.find((s) => s.out && s.out.type === 'wiper' && t >= s.out.t0 && t <= s.end);
  if (w && !loopState) {
    const q = P(t, w.out.t0, w.out.W, E.IO);
    wp.style.left = (D > 0 ? L(72, 940, q) : L(940, 72, q)) + 'px';
    wp.style.opacity = Math.min(clamp((t - w.out.t0) / 0.08), clamp((w.end - t) / 0.12));
  } else wp.style.opacity = 0;
};
</script></body></html>`;
}

async function renderOne(browser, file, outDir) {
  const reel = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (reel.style) {                              // the article has its own script: one of the looks in styles/
    if (await renderStyle(browser, outDir, reel.lang, { style: reel.style, ...reel.script }, path.basename(file, '.json'))) throw new Error(`${file} is not readable enough, see above`);
    return;
  }
  const p = plan(reel);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.setContent(html(reel, p), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.init());
  await page.waitForTimeout(200);
  const base = path.basename(file, '.json');
  if (process.env.PREVIEW) {                    // PREVIEW=0,1.5,6 -> still frames instead of a video
    for (const x of process.env.PREVIEW.split(',').map(Number)) {
      await page.evaluate((v) => window.render(v), x);
      await page.screenshot({ path: path.join(outDir, `${base}@${x}.png`) });
    }
    console.log(base, 'total', p.total.toFixed(2), 'scenes', p.S.map((s) => `${s.type} ${s.vis.toFixed(2)}-${s.end.toFixed(2)}`).join(' | '));
    await page.close();
    return;
  }
  const silent = path.join(os.tmpdir(), base + '-silent.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent]);
  ff.stderr.on('data', (d) => process.stderr.write(d));
  const frames = Math.round(p.total * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate((x) => window.render(x), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on('close', r));
  if (code !== 0) throw new Error('ffmpeg failed for ' + file);
  await page.close();
  const out = path.join(outDir, base + '.mp4');
  addSound(silent, out, frames / FPS, p.events);
  fs.rmSync(silent, { force: true });
  console.log(out, (frames / FPS).toFixed(1) + 's');
}

(async () => {
  const [outDir, ...files] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const f of files) await renderOne(browser, f, outDir);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
