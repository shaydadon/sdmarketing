// Remembers which reel was posted to which network, so nothing is ever posted twice, not even by a re-run.
// Kept as posted.json on the repository's own "social-log" branch (created on first use), through the
// GitHub API with the workflow's GITHUB_TOKEN. The file holds only what is already public.
//
// Each post is written down before it is sent ("sending") and again after:
//   posted   done, never sent again
//   failed   the network refused it, so a later run may try again
//   sending  it may or may not have gone out (the run stopped, or the answer was unclear): never sent
//            again automatically. Look at the network; if it is not there, delete the entry and run again.
const FILE = 'posted.json';
const BRANCH = 'social-log';

async function open(env = process.env) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPOSITORY) throw new Error('the list of posted reels needs GITHUB_TOKEN and GITHUB_REPOSITORY');
  const base = `${env.GITHUB_API_URL || 'https://api.github.com'}/repos/${env.GITHUB_REPOSITORY}`;
  const api = async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    if (res.status === 404 && method === 'GET') return null;
    if (!res.ok) throw new Error(`posted list: ${method} ${path} ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return res.json();
  };
  const text = (o) => JSON.stringify(o, null, 1) + '\n';

  if (!(await api('GET', `/git/ref/heads/${BRANCH}`))) {
    const tree = await api('POST', '/git/trees', { tree: [{ path: FILE, mode: '100644', type: 'blob', content: text({}) }] });
    const commit = await api('POST', '/git/commits', { message: 'Start the list of posted reels', tree: tree.sha, parents: [] });
    await api('POST', '/git/refs', { ref: `refs/heads/${BRANCH}`, sha: commit.sha });
  }
  const file = await api('GET', `/contents/${FILE}?ref=${BRANCH}`);
  if (!file) throw new Error(`posted list: ${FILE} is missing from the ${BRANCH} branch`);
  const list = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
  let sha = file.sha;

  return {
    get: (key) => list[key],
    /** Saves before returning. Throws if it cannot, or if someone else changed the list meanwhile. */
    async set(key, status, url) {
      list[key] = { status, at: new Date().toISOString(), ...(url ? { url } : {}) };
      const r = await api('PUT', `/contents/${FILE}`, { message: `${status}: ${key}`, branch: BRANCH, sha, content: Buffer.from(text(list)).toString('base64') });
      sha = r.content.sha;
    },
  };
}

const keyOf = (network, reel) => `${network}/${reel.lang}/${reel.slug}/${reel.n}`;

module.exports = { open, keyOf };
