// Renders reel scripts (from build-reels.py) into 1080x1920 MP4s.
//   node content/social/render-reel.js <out-dir> <reel.json> [<reel.json> ...]
// Each frame is drawn from a pure render(t) function and screenshotted, so motion is exact at 30 fps.
// Needs playwright (the e2e suite's copy works: NODE_PATH=e2e/node_modules) and ffmpeg.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const FPS = 30;
const FADE = 0.45;
const LOGO = '<svg viewBox="0 0 24 24"><rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/** Scene durations in seconds, sized to how much there is to read. */
function duration(s) {
  if (s.type === 'hook') return 3.6;
  if (s.type === 'list') return 1.6 + s.items.length * 0.8 + 2.6;
  if (s.type === 'qa') return Math.min(8, Math.max(5, 2.2 + (s.q.length + s.a.length) / 24));
  return 4.4; // cta
}

function sceneHtml(s, i, he) {
  const brand = `<div class="brand"><span class="mk">${LOGO}</span><span><b>SD</b><small>marketing</small></span></div>`;
  if (s.type === 'hook') return `<section class="scene hook" id="s${i}">${brand}<span class="eyebrow a">${s.eyebrow}</span><h1 class="a">${s.title}</h1>${s.sub ? `<p class="sub a">${s.sub}</p>` : ''}</section>`;
  if (s.type === 'list') return `<section class="scene list" id="s${i}">${brand}<span class="eyebrow a">${s.eyebrow}</span><h2 class="a">${s.title}</h2><ul class="steps">${s.items.map((x) => `<li class="st"><i>${CHECK}</i><span>${x}</span></li>`).join('')}</ul></section>`;
  if (s.type === 'qa') return `<section class="scene qa" id="s${i}">${brand}<span class="eyebrow a">${s.i} / ${s.of}</span><div class="card a"><p class="q">${s.q}</p><p class="ans">${s.a}</p></div></section>`;
  const img = s.cover ? `<img class="cover a" src="data:image/webp;base64,${fs.readFileSync(s.cover).toString('base64')}" alt="">` : '';
  return `<section class="scene cta" id="s${i}">${brand}${img}<span class="eyebrow a">${s.eyebrow}</span><h1 class="a">${s.title}</h1><span class="url a">${s.url}</span></section>`;
}

function html(reel, T) {
  const he = reel.lang === 'he';
  return `<!doctype html><html lang="${reel.lang}" dir="${he ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800;900&family=IBM+Plex+Mono:wght@500;600&display=block');
:root{--ink:#0A0A0A;--paper:#F5F4F0;--acc:#C8864F;--acc2:#D9A57A;--muted:#9A9893}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--ink)}
body{font-family:Heebo,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.stage{position:fixed;inset:0;overflow:hidden}
.bg{position:absolute;inset:0;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:90px 90px;mask-image:radial-gradient(ellipse at 60% 35%,#000 10%,transparent 75%)}
.glow{position:absolute;width:1300px;height:1300px;left:-400px;top:-300px;background:radial-gradient(circle,#C8864F40,transparent 62%)}
.scene{position:absolute;inset:0;padding:150px 96px 0;display:flex;flex-direction:column;justify-content:center;padding-bottom:140px;visibility:hidden}
.brand{position:absolute;top:96px;${he ? 'right' : 'left'}:96px;display:flex;align-items:center;gap:16px;direction:ltr;font-weight:900;font-size:40px;letter-spacing:-.02em}
.brand small{font-weight:500;color:var(--muted);font-size:40px}
.mk{width:62px;height:62px;border:2px solid var(--acc);border-radius:15px;display:grid;place-items:center}
.mk svg{width:34px;height:34px;fill:var(--acc)}
.eyebrow{display:inline-flex;align-items:center;gap:20px;font-weight:700;font-size:44px;color:var(--muted);align-self:flex-start}
.eyebrow::before{content:"";width:56px;height:5px;background:var(--acc)}
h1{font-weight:900;font-size:${he ? 118 : 108}px;line-height:1.05;letter-spacing:-.03em;margin-top:40px}
h2{font-weight:900;font-size:100px;letter-spacing:-.03em;line-height:1.05;margin-top:30px}
em{font-style:normal;color:var(--acc2)}
.sub{font-size:54px;line-height:1.38;color:#d8d6d0;margin-top:56px}
.steps{list-style:none;margin-top:72px;display:grid;gap:38px}
.steps li{display:flex;align-items:center;gap:32px;font-size:50px;font-weight:600;line-height:1.25}
.steps i{flex:none;width:92px;height:92px;border-radius:50%;background:var(--acc);display:grid;place-items:center}
.steps i svg{width:52px;height:52px;stroke:var(--ink);fill:none;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.card{margin-top:56px;background:#161616;border-radius:44px;padding:64px 60px;box-shadow:0 0 0 2px #2a2a2a,0 60px 120px -40px #000}
.q{font-weight:800;font-size:68px;line-height:1.15;letter-spacing:-.02em;color:var(--acc2)}
.ans{font-size:50px;line-height:1.45;color:#e6e4de;margin-top:44px}
.cta{background:var(--paper);color:var(--ink)}
.cta .eyebrow{color:#66645F}.cta em{color:#9A5F30}.cta .brand small{color:#66645F}
.cover{width:100%;border-radius:32px;box-shadow:0 40px 80px -30px #0008;margin-bottom:70px}
.url{margin-top:60px;align-self:flex-start;direction:ltr;white-space:nowrap;background:var(--ink);color:#fff;font-weight:800;font-size:${Math.min(40, Math.floor(1500 / Math.max(1, (reel.scenes.find((x) => x.type === 'cta') || { url: '' }).url.length)))}px;padding:30px 46px;border-radius:999px}
.bar{position:absolute;top:0;inset-inline-start:0;height:8px;background:var(--acc);z-index:9}
</style></head><body><div class="stage"><div class="bg"></div><div class="glow"></div><div class="bar" id="bar"></div>
${reel.scenes.map((s, i) => sceneHtml(s, i, he)).join('\n')}
</div><script>
const T = ${JSON.stringify(T)};
const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const scenes = T.map((s, i) => document.getElementById('s' + i));
window.render = (t) => {
  document.getElementById('bar').style.width = (100 * t / T[T.length - 1].end) + '%';
  scenes.forEach((el, i) => {
    const s = T[i];
    const last = i === T.length - 1;
    const a = ease((t - s.start) / ${FADE}) * (last ? 1 : 1 - ease((t - s.end + ${FADE}) / ${FADE}));
    el.style.opacity = a; el.style.visibility = a > 0.001 ? 'visible' : 'hidden';
    el.querySelectorAll('.a').forEach((x, k) => {
      const p = ease((t - s.start - 0.1 - k * 0.3) / 0.6);
      x.style.opacity = p; x.style.transform = 'translateY(' + (40 * (1 - p)) + 'px)';
    });
    el.querySelectorAll('.st').forEach((li, k) => {
      const at = s.start + 1.3 + k * 0.8;
      const p = ease((t - at) / 0.45);
      li.style.opacity = p; li.style.transform = 'translateX(' + (${he ? 60 : -60} * (1 - p)) + 'px)';
      li.querySelector('i').style.transform = 'scale(' + (0.4 + 0.6 * ease((t - at - 0.1) / 0.35)) + ')';
    });
  });
};
</script></body></html>`;
}

async function renderOne(browser, file, outDir) {
  const reel = JSON.parse(fs.readFileSync(file, 'utf8'));
  let t = 0;
  const T = reel.scenes.map((s, i) => {
    const d = duration(s);
    const seg = { start: i === 0 ? -0.6 : t - FADE, end: t + d };  // first scene is already in on frame 0
    t += d;
    return seg;
  });
  const total = t;
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.setContent(html(reel, T), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const out = path.join(outDir, path.basename(file, '.json') + '.mp4');
  // Silent AAC track: some networks reject reels without an audio stream.
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-shortest',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
  ff.stderr.on('data', (d) => process.stderr.write(d));
  const frames = Math.ceil(total * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate((x) => window.render(x), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on('close', r));
  if (code !== 0) throw new Error('ffmpeg failed for ' + file);
  await page.close();
  console.log(out, total.toFixed(1) + 's');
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
