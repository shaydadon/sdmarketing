// Render the article covers: node content/covers/render.js [baseUrl]
// Needs the PHP dev server on the repo root (php -S localhost:8811 -t .).
// Writes assets/img/articles/<slug>.webp (1200x630) via a PNG screenshot and ffmpeg.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const base = process.argv[2] || 'http://localhost:8811/';
// [slug, lang]: Hebrew covers go to assets/img/articles/, English ones to assets/img/articles/en/.
// Pass slugs after the base URL to render only those: node render.js http://localhost:8811/ seo-for-small-business
// The list comes from the articles themselves, so a new article gets its covers without editing this file.
const slugs = (dir) => fs.readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f) && !f.startsWith('00-')).sort()
  .map((f) => (fs.readFileSync(path.join(dir, f), 'utf8').match(/^slug:\s*(\S+)/m) || [])[1]).filter(Boolean);
const src = path.join(__dirname, '..', 'articles');
const all = [...slugs(src).map((s) => [s, 'he']), ...slugs(path.join(src, 'en')).map((s) => [s, 'en'])];
const only = process.argv.slice(3);
const jobs = only.length ? all.filter(([s]) => only.includes(s)) : all;
const outDir = path.join(__dirname, '..', '..', 'assets', 'img', 'articles');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [slug, lang] of jobs) {
    const dir = lang === 'en' ? path.join(outDir, 'en') : outDir;
    fs.mkdirSync(dir, { recursive: true });
    await p.goto(`${base}content/covers/cover.php?slug=${slug}&lang=${lang}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const png = path.join(dir, `${slug}.png`);
    await p.screenshot({ path: png });
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '82', path.join(dir, `${slug}.webp`)]);
    fs.unlinkSync(png);
    console.log('wrote', path.relative(path.join(__dirname, '..', '..'), path.join(dir, `${slug}.webp`)), fs.statSync(path.join(dir, `${slug}.webp`)).size, 'bytes');
  }
  await b.close();
})();
