// Publishes rendered reels to Facebook (Page reel), Instagram (Reel) and LinkedIn (company page video post).
//   node content/social/publish.js <dir>     (<dir> holds <lang>-<slug>-<n>.json + .mp4 pairs)
//
// Two ways to post, chosen per network:
// 1. Windsor.ai (preferred): WINDSOR_API_KEY + MEDIA_BASE. The reels must already be online at
//    MEDIA_BASE/<file>.mp4 (the workflow uploads them to the site first); Windsor posts them through
//    the Facebook Page, Instagram account and LinkedIn page connected in Windsor.
// 2. Direct platform APIs with your own tokens (used for a network only when WINDSOR_API_KEY is not set):
//   META_PAGE_TOKEN   long-lived Page access token (pages_manage_posts, pages_read_engagement,
//                     publish_video, instagram_basic, instagram_content_publish)
//   META_PAGE_ID      Facebook Page id                  IG_USER_ID   Instagram professional account id
//   LINKEDIN_TOKEN    access token with w_organization_social
//   LINKEDIN_ORG_ID   LinkedIn company page (organization) id
//   META_API_VERSION  default v23.0       LINKEDIN_VERSION  default 202610 (YYYYMM)
//   DRY_RUN=1         print what would be posted, post nothing
// A network whose credentials are missing is skipped with a warning. Which languages go to which
// network is set in content/social/config.json ("networks"). Nothing is posted twice: see ledger.js.
const fs = require('fs');
const path = require('path');
const ledger = require('./ledger.js');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const E = process.env;
const GV = E.META_API_VERSION || 'v23.0';
const LV = E.LINKEDIN_VERSION || '202610';
const DRY = E.DRY_RUN === '1' || E.DRY_RUN === 'true';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WK = E.WINDSOR_API_KEY;
const MEDIA = (E.MEDIA_BASE || '').replace(/\/$/, '');

async function req(url, opts = {}, what = '') {
  const res = await fetch(url, opts);
  const text = await res.text();
  let body;
  try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
  if (!res.ok) throw Object.assign(new Error(`${what} ${res.status}: ${text.slice(0, 400)}`), { status: res.status });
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

// ---- Windsor.ai: POST https://connectors.windsor.ai/{connector}/actions?api_key=... {account, action, params}
async function windsor(connector, account, action, params) {
  const u = `https://connectors.windsor.ai/${connector}/actions?api_key=${encodeURIComponent(WK)}`;
  const { body } = await req(u, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ account, action, params }),
  }, `windsor ${connector}.${action}`);
  if (body.error || body.errors) throw new Error(`windsor ${connector}.${action}: ${JSON.stringify(body.error || body.errors).slice(0, 400)}`);
  return typeof body.result === 'string' ? body.result : JSON.stringify(body.result ?? body);
}
const mediaUrl = (video) => `${MEDIA}/${path.basename(video)}`;
const W = {
  facebook: (video, caption) => windsor('facebook_organic', E.META_PAGE_ID, 'create_reel', { video_url: mediaUrl(video), description: caption }),
  instagram: (video, caption) => windsor('instagram', E.IG_USER_ID, 'create_video_post', { video_url: mediaUrl(video), caption: caption.slice(0, 2200), share_to_feed: true }),
  async linkedin(video, caption, title) {
    const done = (r) => /publish|urn:li:(ugcPost|share|activity):/i.test(r);
    const base = { title, commentary: caption.slice(0, 3000) };
    let r = await windsor('linkedin_organic', E.LINKEDIN_ORG_ID, 'create_video_post', { ...base, video_url: mediaUrl(video) });
    // LinkedIn may still be processing the video: Windsor then returns a video_urn to publish with later.
    for (let i = 0; i < 12 && !done(r); i++) {
      const urn = (r.match(/urn:li:video:[^\s"',.]+/) || [])[0];
      if (!urn) break;
      await sleep(30000);
      r = await windsor('linkedin_organic', E.LINKEDIN_ORG_ID, 'create_video_post', { ...base, video_urn: urn });
    }
    if (!done(r)) throw new Error('linkedin: not published yet: ' + r.slice(0, 300));
    return r;
  },
};

const viaWindsor = () => WK && MEDIA;
const NETWORKS = {
  facebook: { ready: () => E.META_PAGE_ID && (viaWindsor() || E.META_PAGE_TOKEN), run: (...a) => (viaWindsor() ? W.facebook : facebook)(...a) },
  instagram: { ready: () => E.IG_USER_ID && (viaWindsor() || E.META_PAGE_TOKEN), run: (...a) => (viaWindsor() ? W.instagram : instagram)(...a) },
  linkedin: { ready: () => E.LINKEDIN_ORG_ID && (viaWindsor() || E.LINKEDIN_TOKEN), run: (...a) => (viaWindsor() ? W.linkedin : linkedin)(...a) },
};

(async () => {
  const dir = process.argv[2];
  const reels = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'results.json').sort();
  const results = [];
  let failed = 0;
  const posted = DRY ? null : await ledger.open();          // no list, no posting
  for (const [name, net] of Object.entries(NETWORKS)) {
    const langs = (CFG.networks || {})[name] || [];
    if (!langs.length) continue;
    if (!net.ready()) { console.log(`::warning::${name}: credentials not set, skipped`); continue; }
    for (const f of reels) {
      const reel = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (!langs.includes(reel.lang)) continue;
      const video = path.join(dir, f.replace(/\.json$/, '.mp4'));
      if (DRY) { results.push({ network: name, reel: f, url: '(dry run)' }); console.log(`[dry run] ${name} <- ${f}${viaWindsor() ? ' via Windsor, ' + mediaUrl(video) : ''}`); continue; }
      const key = ledger.keyOf(name, reel);
      const before = posted.get(key);
      if (before && before.status === 'posted') {
        results.push({ network: name, reel: f, url: `already posted ${before.url || ''}`.trim() });
        console.log(`${name} <- ${f}: already posted, skipped`);
        continue;
      }
      if (before && before.status === 'sending') {
        results.push({ network: name, reel: f, url: '⚠️ may already be online, not sent again' });
        console.log(`::warning::${name} <- ${f}: may already be online, so it was not sent again. Check the network; if it is not there, delete "${key}" from posted.json on the social-log branch and run again.`);
        continue;
      }
      await posted.set(key, 'sending');                     // first on the list, then on the network
      try {
        const url = await net.run(video, reel.caption, reel.title);
        results.push({ network: name, reel: f, url });
        console.log(`${name} <- ${f}: ${url}`);
        await posted.set(key, 'posted', url).catch((e) => { failed++; console.log(`::error::${key} was posted but not marked: ${e.message}`); });
      } catch (e) {
        failed++;
        // Only a clear refusal may be tried again. After a timeout or a server error the post may be online.
        if (e.status >= 400 && e.status < 500 && e.status !== 408) await posted.set(key, 'failed');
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
