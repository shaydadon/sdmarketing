// node --test content/social/ledger.test.js
// Runs the real publish.js against a fake GitHub and a fake Windsor: nothing leaves this computer.
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REELS = [['he', 1], ['he', 2], ['en', 1]];

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-'));
  const reels = path.join(dir, 'reels');
  fs.mkdirSync(reels);
  for (const [lang, n] of REELS) {
    fs.writeFileSync(path.join(reels, `${lang}-demo-${n}.json`), JSON.stringify({ lang, slug: 'demo', n, title: 't', caption: 'c' }));
    fs.writeFileSync(path.join(reels, `${lang}-demo-${n}.mp4`), 'x');
  }
  const state = path.join(dir, 'state.json');
  fs.writeFileSync(state, JSON.stringify({ list: null, sha: 0, sent: [] }));
  // replaces fetch in the child process; the state file plays the part of GitHub and the networks
  fs.writeFileSync(path.join(dir, 'fake.js'), `
const fs = require('fs');
const load = () => JSON.parse(fs.readFileSync(${JSON.stringify(state)}, 'utf8'));
const save = (s) => fs.writeFileSync(${JSON.stringify(state)}, JSON.stringify(s));
const json = (status, body) => new Response(JSON.stringify(body), { status });
globalThis.fetch = async (url, o = {}) => {
  const s = load(), mode = process.env.MODE, m = o.method || 'GET', body = o.body ? JSON.parse(o.body) : null;
  if (url.startsWith('https://api.github.com/')) {
    if (mode === 'github-down') return json(500, {});
    if (url.includes('/git/ref/')) return s.list === null ? json(404, {}) : json(200, {});
    if (url.endsWith('/git/trees') || url.endsWith('/git/commits')) return json(201, { sha: 'x' });
    if (url.endsWith('/git/refs')) { s.list = '{}'; save(s); return json(201, {}); }
    if (m === 'GET') return json(200, { sha: String(s.sha), content: Buffer.from(s.list).toString('base64') });
    if (body.sha !== String(s.sha)) return json(409, {});
    s.list = Buffer.from(body.content, 'base64').toString(); s.sha++; save(s);
    return json(200, { content: { sha: String(s.sha) } });
  }
  if (url.startsWith('https://connectors.windsor.ai/')) {
    const net = url.split('/')[3];
    if (mode === 'refused' && net === 'instagram') return json(400, { error: 'no' });
    s.sent.push(net + ' ' + body.params.video_url.split('/').pop()); save(s);
    if (mode === 'crash') process.exit(9);
    if (mode === 'unclear' && net === 'instagram') return json(502, {});
    return json(200, { result: 'published urn:li:share:1' });
  }
  throw new Error('unexpected request ' + url);
};`);
  const run = (MODE = '', extra = {}) => spawnSync(process.execPath, ['-r', path.join(dir, 'fake.js'), path.join(__dirname, 'publish.js'), reels], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, MODE, WINDSOR_API_KEY: 'k', MEDIA_BASE: 'https://example.test/m', META_PAGE_ID: '1', IG_USER_ID: '2', LINKEDIN_ORG_ID: '3', GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'a/b', ...extra },
  });
  const sent = () => JSON.parse(fs.readFileSync(state, 'utf8')).sent;
  return { run, sent };
}
const unique = (a) => assert.equal(new Set(a).size, a.length, 'posted twice: ' + a);

test('posts each reel once, and a second run posts nothing', () => {
  const { run, sent } = setup();
  assert.equal(run().status, 0);
  assert.equal(sent().length, 5);          // 2 Hebrew reels on 2 networks, 1 English on LinkedIn
  assert.equal(run().status, 0);
  assert.equal(sent().length, 5);
});

test('a refused post is tried again, the others are not', () => {
  const { run, sent } = setup();
  assert.equal(run('refused').status, 1);
  assert.equal(sent().length, 3);
  assert.equal(run().status, 0);
  assert.equal(sent().length, 5);
  unique(sent());
});

test('an unclear answer is never sent again automatically', () => {
  const { run, sent } = setup();
  assert.equal(run('unclear').status, 1);
  const r = run();
  assert.equal(sent().length, 5);
  unique(sent());
  assert.match(r.stdout, /may already be online/);
});

test('a run that dies right after sending does not send that reel again', () => {
  const { run, sent } = setup();
  assert.equal(run('crash').status, 9);
  assert.equal(sent().length, 1);
  run();
  unique(sent());
});

test('posts nothing when the list cannot be read', () => {
  const { run, sent } = setup();
  assert.notEqual(run('github-down').status, 0);
  assert.notEqual(run('', { GITHUB_TOKEN: '' }).status, 0);
  assert.equal(sent().length, 0);
});

test('a dry run needs no list and posts nothing', () => {
  const { run, sent } = setup();
  assert.equal(run('github-down', { DRY_RUN: '1' }).status, 0);
  assert.equal(sent().length, 0);
});
