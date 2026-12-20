import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { isValidLogin, normalizeData } from '../src/index.js';

const ORIGIN = 'https://gazette.test';
const ctx = { waitUntil() {} };

try {
  Object.defineProperty(globalThis, 'caches', { value: undefined, configurable: true, writable: true });
} catch (err) { /* ignore */ }

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json' }
});

const USERS = {
  octocat: {
    login: 'octocat',
    name: 'The Octocat',
    bio: 'Mascot & builder',
    blog: 'https://github.blog/',
    location: 'San Francisco',
    followers: 42,
    following: 7,
    public_repos: 3,
    hireable: false,
    created_at: '2011-01-25T18:44:36Z'
  },
  xss: {
    login: 'xss',
    name: '<img src=x onerror=alert(1)>',
    bio: 'bio with <script>alert(1)</script> & "quotes"',
    blog: '',
    location: '<b>here</b>',
    followers: 0,
    following: 0,
    public_repos: 0,
    hireable: false,
    created_at: '2020-02-29T00:00:00Z'
  }
};

const REPOS = {
  octocat: [
    { name: 'zeta', description: 'Newest ship', language: 'JavaScript', stargazers_count: 5, pushed_at: '2026-12-19T10:00:00Z', fork: false, html_url: 'https://github.com/octocat/zeta' },
    { name: 'alpha', description: 'Web engine', language: 'CSS', stargazers_count: 2, pushed_at: '2026-12-10T10:00:00Z', fork: false, html_url: 'https://github.com/octocat/alpha' },
    { name: 'forked', description: 'A fork', language: 'Ruby', stargazers_count: 99, pushed_at: '2026-12-20T10:00:00Z', fork: true, html_url: 'https://github.com/octocat/forked' }
  ],
  xss: []
};

let calls = [];

function mockFetch({ userStatus = 200, reposStatus = 200 } = {}) {
  calls = [];
  globalThis.fetch = async (input) => {
    const url = typeof input === 'string' ? input : input.url;
    calls.push(url);
    if (url === 'https://api.github.com/users/octocat') return json(USERS.octocat, userStatus);
    if (url.startsWith('https://api.github.com/users/octocat/repos')) return json(REPOS.octocat, reposStatus);
    if (url === 'https://api.github.com/users/xss') return json(USERS.xss);
    if (url.startsWith('https://api.github.com/users/xss/repos')) return json(REPOS.xss);
    if (url === 'https://api.github.com/users/ghost') return json({ message: 'Not Found' }, 404);
    if (url === 'https://api.github.com/users/boom') return json({ message: 'boom' }, 500);
    if (url.startsWith('https://github.com/users/octocat/contributions')) {
      return new Response('<html><h2>128 contributions in the last year</h2></html>', { status: 200 });
    }
    if (url.startsWith('https://github.com/users/')) return new Response('', { status: 500 });
    return new Response('unexpected ' + url, { status: 500 });
  };
}

const call = (path, init = {}) => worker.fetch(new Request(ORIGIN + path, init), {}, ctx);
const text = async (path) => (await call(path)).text();

test('landing page ships social metadata and a working preview', async () => {
  const res = await call('/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const html = await res.text();
  assert.match(html, /<title>Gazette — your GitHub profile, printed as a front page<\/title>/);
  assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}/">`));
  assert.ok(html.includes(`<meta property="og:image" content="${ORIGIN}/og.png">`));
  assert.ok(html.includes('<meta property="og:image:width" content="1200">'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(html.includes('<script type="application/ld+json">'));
  assert.ok(html.includes('"@type":"WebApplication"'));
  assert.ok(html.includes(`id="preview" src="${ORIGIN}/u/astralwaydev.svg"`));
  assert.ok(!html.includes('loading="lazy"'));
  assert.ok(html.includes('![Gazette front page for @astralwaydev](' + ORIGIN + '/u/astralwaydev.svg)'));
});

test('og.png is a real PNG served from the Worker', async () => {
  const res = await call('/og.png');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/png');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=86400');
  const bytes = new Uint8Array(await res.arrayBuffer());
  assert.deepEqual(Array.from(bytes.slice(0, 8)), [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.ok(bytes.length > 50000, 'expected a real social card, got ' + bytes.length + ' bytes');

  const head = await call('/og.png', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal((await head.arrayBuffer()).byteLength, 0);
});

test('static routes answer correctly', async () => {
  const health = await call('/healthz');
  assert.equal(health.status, 200);
  assert.equal(await health.text(), 'ok');

  const favicon = await call('/favicon.svg');
  assert.equal(favicon.status, 200);
  assert.match(favicon.headers.get('content-type'), /image\/svg\+xml/);
  assert.match(await favicon.text(), /<svg/);

  const robots = await text('/robots.txt');
  assert.match(robots, /Sitemap: https:\/\/gazette\.test\/sitemap\.xml/);

  const sitemapRes = await call('/sitemap.xml');
  assert.equal(sitemapRes.status, 200);
  assert.match(sitemapRes.headers.get('content-type'), /application\/xml/);
  const sitemap = await sitemapRes.text();
  assert.ok(sitemap.includes(`<loc>${ORIGIN}/</loc>`));

  const missing = await call('/nope');
  assert.equal(missing.status, 404);

  const post = await call('/', { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
});

test('front page renders a GitHub profile as a self-contained animated SVG', async () => {
  mockFetch();
  const res = await call('/u/octocat.svg');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/svg+xml; charset=utf-8');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=1800, s-maxage=1800');
  const svg = await res.text();
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="720" height="440"/);
  assert.ok(svg.includes('The Octocat'));
  assert.ok(svg.includes('ships zeta'), 'lead story should be the newest non-fork repo');
  assert.ok(!svg.includes('forked'), 'forks should not lead the paper');
  assert.ok(svg.includes('128'), 'contribution count from the public summary');
  assert.ok(svg.includes('<animateTransform'));
  assert.ok(svg.includes('<animate '));
  assert.ok(!/<script/i.test(svg), 'no scripts inside the SVG');
  assert.ok(!/\son\w+=/i.test(svg), 'no event handler attributes inside the SVG');

  const head = await call('/u/octocat.svg', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal((await head.arrayBuffer()).byteLength, 0);
});

test('editions change the palette and fall back to paper', async () => {
  mockFetch();
  const paper = await text('/u/octocat.svg');
  const ink = await text('/u/octocat.svg?edition=ink');
  const vermilion = await text('/u/octocat.svg?edition=vermilion');
  const unknown = await text('/u/octocat.svg?edition=neon');
  const upper = await text('/u/octocat.svg?edition=INK');

  assert.ok(paper.includes('fill="#f3efe6"'));
  assert.ok(ink.includes('fill="#16140f"') && ink.includes('#e7784f'));
  assert.ok(vermilion.includes('fill="#a3371a"') && vermilion.includes('#f3efe6'));
  assert.notEqual(paper, ink);
  assert.notEqual(ink, vermilion);
  assert.equal(unknown, paper);
  assert.equal(upper, ink);
});

test('corrections render as 200 SVGs and keep their cache windows', async () => {
  mockFetch();
  const notFoundRes = await call('/u/ghost.svg');
  assert.equal(notFoundRes.status, 200);
  assert.equal(notFoundRes.headers.get('cache-control'), 'public, max-age=300, s-maxage=300');
  const notFound = await notFoundRes.text();
  assert.ok(notFound.includes('No such reader.'));

  mockFetch();
  const invalidRes = await call('/u/bad--name.svg');
  assert.equal(invalidRes.status, 200);
  assert.equal(calls.length, 0, 'malformed handles must not hit the GitHub API');
  const invalid = await invalidRes.text();
  assert.ok(invalid.includes('That byline looks off.') || invalid.includes('byline looks off'));

  mockFetch();
  const lateRes = await call('/u/boom.svg');
  assert.equal(lateRes.status, 200);
  assert.equal(lateRes.headers.get('cache-control'), 'public, max-age=60, s-maxage=60');
  const late = await lateRes.text();
  assert.ok(late.includes('Today&apos;s edition is late.'));
});

test('profile fields are escaped before they reach the SVG', async () => {
  mockFetch();
  const svg = await text('/u/xss.svg');
  assert.ok(svg.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!svg.includes('<img src=x'));
  assert.ok(!svg.includes('<script>alert(1)</script>'));
  assert.ok(svg.includes('&lt;B&gt;HERE&lt;/B&gt;'), 'location is escaped before the dateline uppercases it');
  assert.ok(!svg.includes('<B>HERE</B>'));
});

test('login validation and data normalization', () => {
  assert.equal(isValidLogin('octocat'), true);
  assert.equal(isValidLogin('a'), true);
  assert.equal(isValidLogin('a-b-c'), true);
  assert.equal(isValidLogin('bad--name'), false);
  assert.equal(isValidLogin('-lead'), false);
  assert.equal(isValidLogin('trail-'), false);
  assert.equal(isValidLogin('has space'), false);
  assert.equal(isValidLogin('a'.repeat(40)), false);
  assert.equal(isValidLogin(''), false);

  const data = normalizeData(
    { login: 'demo', name: '', bio: ' hi  there ', blog: 'https://www.example.com/', followers: 3, public_repos: 2, created_at: '2021-05-01T00:00:00Z' },
    [{ name: 'one', description: 'first', language: 'Go', stargazers_count: 4, pushed_at: '2026-01-02T00:00:00Z', fork: false }],
    17
  );
  assert.equal(data.name, 'demo');
  assert.equal(data.bio, 'hi there');
  assert.equal(data.blog, 'example.com');
  assert.equal(data.latest.name, 'one');
  assert.equal(data.totalStars, 4);
  assert.equal(data.joinedYear, '2021');
  assert.equal(data.contributions, 17);
});
