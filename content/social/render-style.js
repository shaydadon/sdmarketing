// Renders a video script in one of the styles (content/social/styles/) to a 1080x1920 video.
//   node content/social/render-style.js <out-dir> content/social/scripts/<slug>.json [<style>:<lang> ...]
// A script file holds { "he": [{ style, caption, ...fields }], "en": [...] }. scripts/stop-losing-leads.json shows
// every style; the fields are listed at the top of each file in styles/. render-reel.js uses render() for posting.
// Every video is checked first: text that is too small, cut off, outside the safe area or gone too fast fails.
//   CHECK=1       only check          PREVIEW=1,5,-1   stills at these seconds (negative: from the end)
//   DRAFT=1       motion3d only: a fast, rough video to judge the movement before the full one
//   SILENT=webm   a silent WebM preview (FFMPEG may point to another ffmpeg); otherwise MP4 with sound
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { LOGO_CSS } = require('./styles/common');

const STYLES = ['chat', 'type', 'notebook', 'split', 'screen', 'motion3d'];
const ENGINE = fs.readFileSync(path.join(__dirname, 'styles', 'engine.js'), 'utf8');
const FPS = 30;
const MAX = 32;
const E = process.env;

async function encode(page, v, name, outDir) {
  const webm = E.SILENT === 'webm';
  const out = path.join(outDir, name + (webm ? '.webm' : '.mp4'));
  const video = webm ? out : path.join(os.tmpdir(), `${name}-${process.pid}.mp4`);
  const codec = webm ? ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19'];
  const ff = spawn(E.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0', ...codec, '-pix_fmt', 'yuv420p', '-r', String(FPS), video]);
  ff.stderr.on('data', (x) => process.stderr.write(x));
  let ended = false;
  const done = new Promise((res) => { ff.on('error', (e) => { console.error(e.message); ended = true; res(1); }); ff.on('close', (c) => { ended = true; res(c); }); });
  ff.stdin.on('error', () => {});                         // the exit code below reports it
  const frames = Math.round(v.total * FPS);
  for (let f = 0; f < frames && !ended; f++) {
    await page.evaluate((t) => window.render(t), f / FPS);
    if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 92 }))) await Promise.race([done, new Promise((r) => ff.stdin.once('drain', r))]);
  }
  ff.stdin.end();
  if (await done) throw new Error('ffmpeg failed for ' + name);
  if (!webm) {
    require('./audio.js').addSound(video, out, frames / FPS, v.events);
    fs.rmSync(video, { force: true });
  }
  console.log('     ' + out);
}

async function render(browser, outDir, lang, data, name) {
  const { style } = data;
  if (!STYLES.includes(style)) throw new Error(`${name}: unknown style "${style}"`);
  const he = lang === 'he';
  const v = require('./styles/' + style)(data, he);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html lang="${lang}" dir="${he ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<style>@import url('https://fonts.googleapis.com/css2?family=${v.font}&family=Heebo:wght@500;700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden}body{position:relative;font-family:${v.family},Heebo,sans-serif}
h1,h2{white-space:pre-line}${LOGO_CSS}${v.css}</style></head><body>${v.body}<script>${ENGINE}</script><script>${v.extra || ''}</script></body></html>`, { waitUntil: 'networkidle' });
  const family = v.family.replace(/'/g, '');
  const loaded = await page.evaluate(async (f) => {
    await document.fonts.ready;
    return [...document.fonts].some((x) => x.family.replace(/["']/g, '') === f && x.status === 'loaded');
  }, family);
  await page.evaluate(() => window.init());
  const bad = await page.evaluate((t) => window.check(t), v.total);
  if (!loaded) bad.unshift(`the font ${family} did not load`);
  if (v.total > MAX) bad.push(`${v.total.toFixed(1)}s long, the maximum is ${MAX}s`);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} ${style} ${v.total.toFixed(1)}s${bad.map((b) => '\n     - ' + b).join('')}`);
  if (E.PREVIEW) {
    for (const x of E.PREVIEW.split(',').map(Number)) {
      const t = x < 0 ? v.total + x : x;
      if (t > v.total) continue;
      await page.evaluate((s) => window.render(s), t);
      await page.screenshot({ path: path.join(outDir, `${name}@${x < 0 ? 'end' : String(x).padStart(2, '0')}.png`) });
    }
  } else if (!E.CHECK && !bad.length) await encode(page, v, name, outDir);
  await page.close();
  return bad.length;
}

module.exports = { render };

if (require.main === module) (async () => {
  const [outDir, file, ...only] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const all = JSON.parse(fs.readFileSync(file, 'utf8'));
  const slug = path.basename(file, '.json');
  const jobs = ['he', 'en'].flatMap((l) => (all[l] || []).map((d, i) => [l, d, `${l}-${slug}-${i + 1}`])).filter(([l, d]) => !only.length || only.includes(`${d.style}:${l}`));
  const browser = await chromium.launch();
  const res = await Promise.all(jobs.map((j) => render(browser, outDir, ...j))).finally(() => browser.close());
  process.exit(res.some(Boolean) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
