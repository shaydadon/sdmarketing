// Publishes rendered reels to Facebook (Page reel), Instagram (Reel) and LinkedIn (company page video post).
//   node content/social/publish.js <dir>     (<dir> holds <lang>-<slug>-<n>.json + .mp4 pairs)
//
// Environment (GitHub secrets / variables):
//   META_PAGE_TOKEN   long-lived Page access token (pages_manage_posts, pages_read_engagement,
//                     publish_video, instagram_basic, instagram_content_publish)
//   META_PAGE_ID      Facebook Page id                  IG_USER_ID   Instagram professional account id
//   LINKEDIN_TOKEN    access token with w_organization_social
//   LINKEDIN_ORG_ID   LinkedIn company page (organization) id
//   META_API_VERSION  default v23.0       LINKEDIN_VERSION  default 202610 (YYYYMM)
//   DRY_RUN=1         print what would be posted, post nothing
// A network whose credentials are missing is skipped with a warning. Which languages go to which
// network is set in content/social/config.json ("networks").
const fs = require('fs');
const path = require('path');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const E = process.env;
const GV = E.META_API_VERSION || 'v23.0';
const LV = E.LINKEDIN_VERSION || '202610';
const DRY = E.DRY_RUN === '1' || E.DRY_RUN === 'true';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function req(url, opts = {}, what = '') {
  const res = await fetch(url, opts);
  const text = await res.text();
  let body;
  try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
  if (!res.ok) throw new Error(`${what} ${res.status}: ${text.slice(0, 400)}`);
  return { body, headers: res.headers };
}
const graph = (p, params, method = 'POST') => {
  const u = new URL(`https://graph.facebook.com/${GV}/${p}`);
  for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
  u.searchParams.set('access_token', E.META_PAGE_TOKEN);
  return req(u, { method }, `graph ${p}`).then((r) => r.body);
};

async function facebook(video, caption) {
  const start = await graph(`${E.META_PAGE_ID}/video_reels`, { upload_phase: 'start' });
  const bytes = fs.readFileSync(video);
  await req(`https://rupload.facebook.com/video-upload/${GV}/${start.video_id}`, {
    method: 'POST',
    headers: { Authorization: `OAuth ${E.META_PAGE_TOKEN}`, offset: '0', file_size: String(bytes.length) },
    body: bytes,
  }, 'facebook upload');
  await graph(`${E.META_PAGE_ID}/video_reels`, {
    upload_phase: 'finish', video_id: start.video_id, video_state: 'PUBLISHED', description: caption,
  });
  return `https://www.facebook.com/reel/${start.video_id}`;
}

async function instagram(video, caption) {
  const c = await graph(`${E.IG_USER_ID}/media`, { media_type: 'REELS', upload_type: 'resumable', caption, share_to_feed: 'true' });
  const bytes = fs.readFileSync(video);
  await req(`https://rupload.facebook.com/ig-api-upload/${GV}/${c.id}`, {
    method: 'POST',
    headers: { Authorization: `OAuth ${E.META_PAGE_TOKEN}`, offset: '0', file_size: String(bytes.length) },
    body: bytes,
  }, 'instagram upload');
  for (let i = 0; i < 60; i++) {                       // processing usually takes under a minute
    const s = await graph(c.id, { fields: 'status_code,status' }, 'GET');
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('instagram processing: ' + (s.status || s.status_code));
    await sleep(5000);
  }
  const pub = await graph(`${E.IG_USER_ID}/media_publish`, { creation_id: c.id });
  const info = await graph(pub.id, { fields: 'permalink' }, 'GET').catch(() => ({}));
  return info.permalink || `instagram media ${pub.id}`;
}

async function linkedin(video, caption, title) {
  const H = { Authorization: `Bearer ${E.LINKEDIN_TOKEN}`, 'LinkedIn-Version': LV, 'X-Restli-Protocol-Version': '2.0.0', 'Content-Type': 'application/json' };
  const owner = `urn:li:organization:${E.LINKEDIN_ORG_ID}`;
  const bytes = fs.readFileSync(video);
  const init = (await req('https://api.linkedin.com/rest/videos?action=initializeUpload', {
    method: 'POST', headers: H,
    body: JSON.stringify({ initializeUploadRequest: { owner, fileSizeBytes: bytes.length, uploadCaptions: false, uploadThumbnail: false } }),
  }, 'linkedin init')).body.value;
  const etags = [];
  for (const part of init.uploadInstructions) {
    const r = await fetch(part.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes.subarray(part.firstByte, part.lastByte + 1) });
    if (!r.ok) throw new Error(`linkedin part upload ${r.status}: ${(await r.text()).slice(0, 300)}`);
    etags.push(r.headers.get('etag'));
  }
  await req('https://api.linkedin.com/rest/videos?action=finalizeUpload', {
    method: 'POST', headers: H,
    body: JSON.stringify({ finalizeUploadRequest: { video: init.video, uploadToken: init.uploadToken || '', uploadedPartIds: etags } }),
  }, 'linkedin finalize');
  for (let i = 0; i < 60; i++) {
    const v = (await req(`https://api.linkedin.com/rest/videos/${encodeURIComponent(init.video)}`, { headers: H }, 'linkedin status')).body;
    if (v.status === 'AVAILABLE') break;
    if (v.status === 'PROCESSING_FAILED') throw new Error('linkedin processing failed');
    await sleep(5000);
  }
  const post = await req('https://api.linkedin.com/rest/posts', {
    method: 'POST', headers: H,
    body: JSON.stringify({
      // LinkedIn's "little text" format: escape reserved characters, turn #tags into hashtag templates
      author: owner, commentary: caption.replace(/[(){}\[\]<>@|~_*#\\]/g, (c) => '\\' + c).replace(/\\#((?:[^\s#\\]|\\_)+)/g, (m, t) => `{hashtag|\\#|${t.replace(/\\_/g, '_')}}`), visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      content: { media: { title, id: init.video } }, lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false,
    }),
  }, 'linkedin post');
  const id = post.headers.get('x-restli-id');
  return id ? `https://www.linkedin.com/feed/update/${id}` : 'linkedin post created';
}

const NETWORKS = {
  facebook: { ready: () => E.META_PAGE_TOKEN && E.META_PAGE_ID, run: facebook },
  instagram: { ready: () => E.META_PAGE_TOKEN && E.IG_USER_ID, run: instagram },
  linkedin: { ready: () => E.LINKEDIN_TOKEN && E.LINKEDIN_ORG_ID, run: linkedin },
};

(async () => {
  const dir = process.argv[2];
  const reels = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'results.json').sort();
  const results = [];
  let failed = 0;
  for (const [name, net] of Object.entries(NETWORKS)) {
    const langs = (CFG.networks || {})[name] || [];
    if (!langs.length) continue;
    if (!net.ready()) { console.log(`::warning::${name}: credentials not set, skipped`); continue; }
    for (const f of reels) {
      const reel = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (!langs.includes(reel.lang)) continue;
      const video = path.join(dir, f.replace(/\.json$/, '.mp4'));
      if (DRY) { results.push({ network: name, reel: f, url: '(dry run)' }); console.log(`[dry run] ${name} <- ${f}`); continue; }
      try {
        const url = await net.run(video, reel.caption, reel.title);
        results.push({ network: name, reel: f, url });
        console.log(`${name} <- ${f}: ${url}`);
      } catch (e) {
        failed++;
        results.push({ network: name, reel: f, error: String(e.message || e) });
        console.log(`::error::${name} <- ${f}: ${e.message || e}`);
      }
    }
  }
  fs.writeFileSync(path.join(dir, 'results.json'), JSON.stringify(results, null, 1));
  if (E.GITHUB_STEP_SUMMARY) {
    const rows = results.map((r) => `| ${r.network} | ${r.reel.replace('.json', '')} | ${r.url || '❌ ' + r.error.replace(/\|/g, '/')} |`);
    fs.appendFileSync(E.GITHUB_STEP_SUMMARY, `### Social reels\n\n| Network | Reel | Result |\n|---|---|---|\n${rows.join('\n') || '| - | nothing posted | |'}\n`);
  }
  process.exit(failed ? 1 : 0);
})();
