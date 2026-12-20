import { GLYPHS, SPACE } from './glyphs.js';
import { renderLanding, renderFavicon } from './landing.js';
import { OG_PNG_BASE64 } from './og-image.js';

export const SITE = 'gazette.astralwaydev.workers.dev';
function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
const OG_PNG = base64ToBytes(OG_PNG_BASE64);
const UA = 'gazette/1.0 (+https://github.com/astralwaydev/gazette)';
const API = 'https://api.github.com';
const W = 720;
const H = 440;
const SERIF = "Georgia, 'Times New Roman', Times, 'Liberation Serif', 'DejaVu Serif', serif";
const MONO = "'IBM Plex Mono', Consolas, Menlo, 'DejaVu Sans Mono', monospace";

export const EDITIONS = {
  paper: {
    bg: '#f3efe6', band: '#eae4d6', ink: '#16140f', soft: '#3f3b33', muted: '#6b6457',
    rule: '#c2b9a6', accent: '#c4451f', accentDeep: '#a3371a', star: '#c4451f'
  },
  ink: {
    bg: '#16140f', band: '#1e1b15', ink: '#f3efe6', soft: '#d4cdbd', muted: '#978f7f',
    rule: '#3b362d', accent: '#e7784f', accentDeep: '#e7784f', star: '#e7784f'
  },
  vermilion: {
    bg: '#a3371a', band: '#8d2f16', ink: '#f3efe6', soft: '#f3e2d6', muted: '#efd9cb',
    rule: '#c4745b', accent: '#f3efe6', accentDeep: '#f3efe6', star: '#f3efe6'
  }
};

/* ------------------------------------------------------------------ */
/* text helpers                                                        */
/* ------------------------------------------------------------------ */

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function collapse(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function measureSerif(text, style = 'regular') {
  const table = GLYPHS[style] || GLYPHS.regular;
  const space = SPACE[style] == null ? SPACE.regular : SPACE[style];
  let units = 0;
  for (const ch of String(text)) units += ch === ' ' ? space : (table[ch] == null ? 0.56 : table[ch]);
  return units;
}

function fitSerif(text, maxWidth, size, style = 'regular') {
  if (measureSerif(text, style) * size <= maxWidth) return text;
  let t = String(text).trimEnd();
  while (t.length > 1 && measureSerif(t + '…', style) * size > maxWidth) t = t.slice(0, -1).trimEnd();
  return t + '…';
}

function ellipsizeLine(text, maxWidth, size, style) {
  let t = String(text).replace(/[…\s]+$/, '');
  if (!t) return '…';
  while (t.length > 1 && measureSerif(t + '…', style) * size > maxWidth) t = t.slice(0, -1).trimEnd();
  return t + '…';
}

function wrapSerif(text, maxWidth, size, style = 'regular', maxLines = Infinity) {
  const words = collapse(text).split(' ').filter(Boolean);
  const lines = [];
  let line = '';
  let truncated = false;
  for (const rawWord of words) {
    let word = rawWord;
    if (measureSerif(word, style) * size > maxWidth) word = fitSerif(word, maxWidth, size, style);
    const candidate = line ? line + ' ' + word : word;
    if (measureSerif(candidate, style) * size <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) {
        truncated = true;
        break;
      }
    }
    line = word;
  }
  if (line) {
    if (lines.length < maxLines) lines.push(line);
    else truncated = true;
  }
  if (truncated && Number.isFinite(maxLines) && lines.length) {
    lines[maxLines - 1] = ellipsizeLine(lines[maxLines - 1], maxWidth, size, style);
  }
  return lines;
}

function monoWidth(text, size, ls = 0) {
  const n = [...String(text)].length;
  return n * size * 0.6 + Math.max(0, n - 1) * ls;
}

function fitMono(text, maxWidth, size, ls = 0) {
  const chars = [...String(text)];
  if (monoWidth(chars.join(''), size, ls) <= maxWidth) return chars.join('');
  let t = chars.join('');
  while (t.length > 1 && monoWidth(t + '…', size, ls) > maxWidth) t = t.slice(0, -1).trimEnd();
  return t + '…';
}

function formatCount(value) {
  const n = Number(value) || 0;
  if (n < 1000) return String(n);
  if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  if (n < 1000000) return Math.round(n / 1000) + 'k';
  return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
}

const DATE_FMT = new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
});

function editionDate(now = new Date()) {
  return DATE_FMT.format(now).toUpperCase();
}

function monthYear(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(d)
    .toUpperCase();
}

function normalizeBlog(blog) {
  let b = collapse(blog);
  if (!b) return '';
  b = b.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
  return b;
}

/* ------------------------------------------------------------------ */
/* fitting                                                             */
/* ------------------------------------------------------------------ */

function fitMasthead(raw) {
  const maxWidth = 580;
  const maxSize = 84;
  const minSize = 24;
  const lsFactor = -0.01;
  let text = raw;
  let units = measureSerif(text, 'bold') + Math.max(0, text.length - 1) * lsFactor;
  let size = Math.min(maxSize, Math.floor(maxWidth / Math.max(units, 0.001)));
  if (!Number.isFinite(size) || size < minSize) {
    size = minSize;
    text = fitSerif(text, maxWidth, minSize, 'bold');
  }
  const ls = Math.round(size * lsFactor * 100) / 100;
  const width = measureSerif(text, 'bold') * size + Math.max(0, text.length - 1) * ls;
  return { text, size, ls, width };
}

function fitTagline(text) {
  for (const size of [17, 16, 15, 14, 13]) {
    if (measureSerif(text, 'italic') * size <= 672) return { size, text };
  }
  return { size: 13, text: fitSerif(text, 672, 13, 'italic') };
}

function fitHeadline(text, maxWidth) {
  const raw = collapse(text);
  for (const size of [36, 33, 30, 27, 24]) {
    const lines = wrapSerif(raw, maxWidth, size, 'bold', 2);
    if (lines.length <= 2 && lines.join(' ') === raw) {
      return { size, lines, lh: Math.round(size * 1.06) };
    }
  }
  const size = 24;
  return { size, lines: wrapSerif(raw, maxWidth, size, 'bold', 2), lh: Math.round(size * 1.06) };
}

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

export function isValidLogin(login) {
  return typeof login === 'string'
    && login.length >= 1
    && login.length <= 39
    && /^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(login);
}

function normalizeEdition(value) {
  const key = String(value || '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(EDITIONS, key) ? key : 'paper';
}

export function normalizeData(user, repos, contributions) {
  const login = String(user.login || '');
  const clean = Array.isArray(repos) ? repos.filter((r) => r && typeof r === 'object') : [];
  const nonForks = clean.filter((r) => !r.fork);
  const pool = nonForks.length ? nonForks : clean;
  const sorted = [...pool].sort((a, b) => {
    const ta = new Date(a.pushed_at || 0).getTime() || 0;
    const tb = new Date(b.pushed_at || 0).getTime() || 0;
    return tb - ta;
  });
  const toRepo = (r) => ({
    name: String(r.name || 'untitled'),
    description: collapse(r.description),
    language: r.language ? String(r.language) : '',
    stars: Number(r.stargazers_count) || 0,
    pushedAt: r.pushed_at || r.updated_at || null,
    url: r.html_url || ''
  });
  const latest = sorted[0] ? toRepo(sorted[0]) : null;
  const others = sorted.slice(1, 3).map(toRepo);

  const totalStars = clean.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);

  const langCounts = new Map();
  for (const r of clean) {
    if (!r.language) continue;
    const lang = String(r.language);
    langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
  }
  const languages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3);

  const created = new Date(user.created_at || Date.now());
  const joinedYear = Number.isNaN(created.getTime()) ? '' : String(created.getUTCFullYear());

  return {
    login,
    name: collapse(user.name) || login,
    bio: collapse(user.bio),
    blog: normalizeBlog(user.blog),
    location: collapse(user.location),
    followers: Number(user.followers) || 0,
    following: Number(user.following) || 0,
    publicRepos: Number(user.public_repos) || clean.length,
    joinedYear,
    hireable: Boolean(user.hireable),
    contributions: contributions == null ? null : Number(contributions),
    totalStars,
    languages,
    latest,
    others
  };
}

async function fetchContributions(login, signal) {
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(login)}/contributions`, {
      headers: { 'User-Agent': UA, Accept: 'text/html' },
      signal
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
    if (match) {
      const n = Number(match[1].replace(/,/g, ''));
      return Number.isFinite(n) ? n : null;
    }
    if (/No contributions in the last year/i.test(html)) return 0;
    return null;
  } catch (err) {
    return null;
  }
}

export async function fetchGazetteData(login, env = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': UA,
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (env && env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + env.GITHUB_TOKEN;

  let signal;
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    signal = AbortSignal.timeout(7000);
  }
  const encoded = encodeURIComponent(login);

  const [userRes, reposRes, contributions] = await Promise.all([
    fetch(`${API}/users/${encoded}`, { headers, signal }),
    fetch(`${API}/users/${encoded}/repos?per_page=100&sort=pushed`, { headers, signal }).catch(() => null),
    fetchContributions(login, signal)
  ]);

  if (userRes.status === 404) return { notFound: true };
  if (!userRes.ok) {
    const info = [
      'status=' + userRes.status,
      'remaining=' + (userRes.headers.get('x-ratelimit-remaining') || '?'),
      'reset=' + (userRes.headers.get('x-ratelimit-reset') || '?')
    ].join(' ');
    console.error('gazette: GitHub API rejected user fetch: ' + info);
    throw new Error('GitHub API responded ' + userRes.status);
  }
  const user = await userRes.json();

  let repos = [];
  if (reposRes && reposRes.ok) {
    try {
      const json = await reposRes.json();
      if (Array.isArray(json)) repos = json;
    } catch (err) {
      repos = [];
    }
  }
  return normalizeData(user, repos, contributions);
}

/* ------------------------------------------------------------------ */
/* SVG: gazette front page                                             */
/* ------------------------------------------------------------------ */

function pulseRings(cx, cy, t) {
  return `<circle cx="${cx}" cy="${cy}" r="3" fill="${t.accent}"/>`
    + `<circle cx="${cx}" cy="${cy}" r="3" fill="none" stroke="${t.accent}" stroke-width="1.2">`
    + `<animate attributeName="r" values="3;9" dur="2.6s" repeatCount="indefinite"/>`
    + `<animate attributeName="opacity" values="0.55;0" dur="2.6s" repeatCount="indefinite"/></circle>`
    + `<circle cx="${cx}" cy="${cy}" r="3" fill="none" stroke="${t.accent}" stroke-width="1.2">`
    + `<animate attributeName="r" values="3;9" dur="2.6s" begin="-1.3s" repeatCount="indefinite"/>`
    + `<animate attributeName="opacity" values="0.55;0" dur="2.6s" begin="-1.3s" repeatCount="indefinite"/></circle>`;
}

export function renderGazette(data, editionName = 'paper') {
  const t = EDITIONS[editionName] || EDITIONS.paper;
  const login = data.login;
  const displayName = collapse(data.name) || login;

  /* masthead */
  const mh = fitMasthead(displayName.toUpperCase() || login.toUpperCase());
  const starR = 16.5;
  const starCx = Math.min(696 - starR - 1, 24 + mh.width + 30 + starR);
  const starCy = 120 - mh.size * 0.345;
  const diag = (starR * 0.7071).toFixed(1);

  const tagRaw = data.bio || 'Independent maker, building in public on GitHub.';
  const tag = fitTagline(tagRaw);

  /* dateline */
  const dateStr = editionDate();
  const dateW = monoWidth(dateStr, 10, 1.5);
  const locRaw = ('LIVE FROM GITHUB — ' + (data.location || 'THE INTERNET')).toUpperCase();
  const locText = fitMono(locRaw, 696 - dateW - 20 - 38, 10, 1.5);

  /* lead story */
  const latest = data.latest;
  let kickerRaw;
  let headlineRaw;
  let deckRaw;
  let bylineRaw;
  if (latest) {
    kickerRaw = 'LEAD STORY' + (latest.language ? ' · ' + latest.language.toUpperCase() : '');
    headlineRaw = displayName + ' ships ' + latest.name;
    deckRaw = latest.description || data.bio || 'A fresh dispatch from the open-source desk.';
    const when = latest.pushedAt ? monthYear(latest.pushedAt) : '';
    bylineRaw = (when ? 'UPDATED ' + when + ' · ' : '') + 'GITHUB.COM/' + login + '/' + latest.name;
  } else {
    kickerRaw = 'LEAD STORY · OPEN SOURCE';
    headlineRaw = displayName + ' is building in public';
    deckRaw = data.bio || 'A new byline on GitHub, filing stories in code.';
    bylineRaw = 'ON GITHUB SINCE ' + (data.joinedYear || 'RECENTLY') + ' · GITHUB.COM/' + login;
  }
  const colX = 24;
  const colW = 406;
  const kicker = fitMono(kickerRaw.toUpperCase(), colW, 10, 1.7);
  const hl = fitHeadline(headlineRaw, colW);
  const hlBaseY = Math.round(202 + hl.size * 0.72);
  const hlBaselines = hl.lines.map((_, i) => hlBaseY + i * hl.lh);
  const hlSvg = hl.lines.map((line, i) =>
    `<text x="${colX}" y="${hlBaselines[i]}" font-family="${SERIF}" font-size="${hl.size}" font-weight="700" fill="${t.ink}">${esc(line)}</text>`
  ).join('');

  const deckLines = wrapSerif(deckRaw, colW - 4, 15.5, 'italic', 2);
  const deckStart = hlBaselines[hlBaselines.length - 1] + 25;
  const deckBaselines = deckLines.map((_, i) => round2(deckStart + i * 19.5));
  const deckSvg = deckLines.map((line, i) =>
    `<text x="${colX}" y="${deckBaselines[i]}" font-family="${SERIF}" font-size="15.5" font-style="italic" fill="${t.soft}">${esc(line)}</text>`
  ).join('');

  const byline = fitMono(bylineRaw.toUpperCase(), colW, 10, 1.2);
  const bylineY = Math.round(deckBaselines[deckBaselines.length - 1] + 24);

  /* also inside */
  const others = Array.isArray(data.others) ? data.others.slice(0, 2) : [];
  const otherRowH = 17;
  let otherFirst = 376 - otherRowH * (others.length - 1);
  if (otherFirst < bylineY + 21) otherFirst = bylineY + 26;
  const othersSvg = others.map((r, i) => {
    const y = Math.round(otherFirst + i * otherRowH);
    const prefixFitted = fitMono('→ ' + r.name, colW, 10, 1.1);
    let descFitted = '';
    if (r.description) {
      const remain = colW - monoWidth(prefixFitted, 10, 1.1) - 2;
      if (remain > 42) descFitted = fitMono(' — ' + r.description, remain, 10, 1.1);
      else descFitted = '';
    }
    return `<text x="${colX}" y="${y}" font-family="${MONO}" font-size="10" letter-spacing="1.1">`
      + `<tspan fill="${t.accentDeep}">→ </tspan>`
      + `<tspan fill="${t.ink}">${esc(prefixFitted.slice(2))}</tspan>`
      + `<tspan fill="${t.muted}">${esc(descFitted)}</tspan>`
      + `</text>`;
  }).join('');

  /* sidebar */
  const sx0 = 452;
  const sx1 = 696;
  const sx2 = 574;
  const tile = (x, valueY, labelY, label, value) =>
    `<text x="${x}" y="${valueY}" font-family="${SERIF}" font-size="32" font-weight="700" fill="${t.ink}">${esc(value)}</text>`
    + `<text x="${x}" y="${labelY}" font-family="${MONO}" font-size="9.5" letter-spacing="1.2" fill="${t.muted}">${esc(label)}</text>`;

  const hasContrib = data.contributions != null && Number.isFinite(data.contributions);
  const tilesSvg = [
    tile(sx0, 223, 237, 'REPOS', formatCount(data.publicRepos)),
    tile(sx2, 223, 237, 'STARS', formatCount(data.totalStars)),
    tile(sx0, 281, 295, 'FOLLOWERS', formatCount(data.followers)),
    tile(sx2, 281, 295, hasContrib ? 'CONTRIBUTIONS' : 'FOLLOWING', hasContrib ? formatCount(data.contributions) : formatCount(data.following))
  ].join('');

  const langs = Array.isArray(data.languages) ? data.languages.slice(0, 3) : [];
  const langsSvg = langs.length
    ? langs.map(([lang, count], i) => {
      const y = 346 + i * 15;
      return `<circle cx="457.5" cy="${y - 3.4}" r="2.6" fill="${t.accent}"/>`
        + `<text x="467" y="${y}" font-family="${MONO}" font-size="10.5" letter-spacing="1" fill="${t.ink}">${esc(fitMono(lang.toUpperCase(), 150, 10.5, 1))}</text>`
        + `<text x="${sx1}" y="${y}" text-anchor="end" font-family="${MONO}" font-size="9.5" letter-spacing="1" fill="${t.muted}">${esc(count + (count === 1 ? ' REPO' : ' REPOS'))}</text>`;
    }).join('')
    : `<text x="${sx0}" y="346" font-family="${SERIF}" font-size="14" font-style="italic" fill="${t.muted}">No public languages on file yet.</text>`;

  /* footer band */
  const colophon = SITE.toUpperCase();
  const colophonSize = 9;
  const colophonLs = 1.1;
  const colophonW = monoWidth(colophon, colophonSize, colophonLs);
  const site = data.blog || ('github.com/' + login);
  const classifiedRaw = ((data.hireable ? 'OPEN TO WORK — ' : 'CLASSIFIEDS — ') + site).toUpperCase();
  const classified = fitMono(classifiedRaw, 696 - colophonW - 22 - 40, 10, 1.25);

  const title = `Gazette front page for ${displayName} (@${login})`;
  const descText = `${headlineRaw}. ${formatCount(data.publicRepos)} public repositories, ${formatCount(data.totalStars)} stars, ${formatCount(data.followers)} followers.`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="gazette-title gazette-desc">`
    + `<title id="gazette-title">${esc(title)}</title>`
    + `<desc id="gazette-desc">${esc(descText)}</desc>`
    + `<rect width="${W}" height="${H}" fill="${t.bg}"/>`

    /* dateline */
    + pulseRings(27, 32.5, t)
    + `<text x="38" y="36" font-family="${MONO}" font-size="10" letter-spacing="1.5" fill="${t.muted}">${esc(locText)}</text>`
    + `<text x="696" y="36" text-anchor="end" font-family="${MONO}" font-size="10" letter-spacing="1.5" fill="${t.muted}">${esc(dateStr)}</text>`
    + `<line x1="24" y1="44" x2="696" y2="44" stroke="${t.rule}" stroke-width="1"/>`

    /* masthead */
    + `<text x="24" y="120" font-family="${SERIF}" font-size="${mh.size}" font-weight="700" letter-spacing="${mh.ls}" fill="${t.ink}">${esc(mh.text)}</text>`
    + `<g transform="translate(${round2(starCx)} ${round2(starCy)})"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="46s" repeatCount="indefinite"/>`
    + `<g stroke="${t.star}" stroke-width="2.3" stroke-linecap="round">`
    + `<line x1="0" y1="-${starR}" x2="0" y2="${starR}"/>`
    + `<line x1="-${starR}" y1="0" x2="${starR}" y2="0"/>`
    + `<line x1="-${diag}" y1="-${diag}" x2="${diag}" y2="${diag}"/>`
    + `<line x1="${diag}" y1="-${diag}" x2="-${diag}" y2="${diag}"/>`
    + `</g></g></g>`
    + `<text x="24" y="146" font-family="${SERIF}" font-size="${tag.size}" font-style="italic" fill="${t.soft}">${esc(tag.text)}</text>`
    + `<line x1="24" y1="160" x2="696" y2="160" stroke="${t.ink}" stroke-width="1.2"/>`

    /* column rule */
    + `<line x1="440" y1="160" x2="440" y2="384" stroke="${t.rule}" stroke-width="1"/>`

    /* left column */
    + `<text x="${colX}" y="185" font-family="${MONO}" font-size="10" letter-spacing="1.7" fill="${t.accentDeep}">${esc(kicker)}</text>`
    + hlSvg
    + deckSvg
    + `<text x="${colX}" y="${bylineY}" font-family="${MONO}" font-size="10" letter-spacing="1.2" fill="${t.muted}">${esc(byline)}</text>`
    + othersSvg

    /* sidebar */
    + `<text x="${sx0}" y="185" font-family="${MONO}" font-size="10" letter-spacing="1.6" fill="${t.accentDeep}">BY THE NUMBERS</text>`
    + tilesSvg
    + `<line x1="${sx0}" y1="249" x2="${sx1}" y2="249" stroke="${t.rule}" stroke-width="1"/>`
    + `<line x1="${sx0}" y1="307" x2="${sx1}" y2="307" stroke="${t.rule}" stroke-width="1"/>`
    + `<text x="${sx0}" y="327" font-family="${MONO}" font-size="10" letter-spacing="1.6" fill="${t.accentDeep}">IN THIS EDITION</text>`
    + langsSvg

    /* footer band */
    + `<rect x="0" y="384" width="${W}" height="56" fill="${t.band}"/>`
    + `<line x1="0" y1="384" x2="${W}" y2="384" stroke="${t.rule}" stroke-width="1"/>`
    + pulseRings(29, 411, t)
    + `<text x="40" y="415" font-family="${MONO}" font-size="10" letter-spacing="1.25" fill="${t.soft}">${esc(classified)}</text>`
    + `<text x="696" y="415" text-anchor="end" font-family="${MONO}" font-size="${colophonSize}" letter-spacing="${colophonLs}" fill="${t.accentDeep}">${esc(colophon)}</text>`
    + `</svg>`;
}

/* ------------------------------------------------------------------ */
/* SVG: error states                                                   */
/* ------------------------------------------------------------------ */

export function renderError(kind, { login = '', editionName = 'paper' } = {}) {
  const t = EDITIONS[editionName] || EDITIONS.paper;
  const cards = {
    invalid: {
      kicker: 'CORRECTION',
      headline: 'That byline looks off.',
      message: 'GitHub handles use letters, numbers, and single hyphens, up to 39 characters. Check the handle and refresh the front page.'
    },
    notFound: {
      kicker: 'CORRECTION',
      headline: 'No such reader.',
      message: (login ? '@' + login : 'That handle') + " doesn't appear on GitHub. Check the spelling and refresh the front page."
    },
    apiError: {
      kicker: 'LATE EDITION',
      headline: "Today's edition is late.",
      message: "GitHub didn't answer in time. Give the press a minute and refresh the front page."
    }
  };
  const info = cards[kind] || cards.apiError;
  const dateStr = editionDate();
  const msgLines = wrapSerif(info.message, 600, 15.5, 'italic', 2);
  const msgSvg = msgLines.map((line, i) =>
    `<text x="24" y="${170 + i * 21}" font-family="${SERIF}" font-size="15.5" font-style="italic" fill="${t.soft}">${esc(line)}</text>`
  ).join('');
  const r = 13;
  const d = (r * 0.7071).toFixed(1);
  const star = `<g transform="translate(654 112)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="38s" repeatCount="indefinite"/>`
    + `<g stroke="${t.star}" stroke-width="2" stroke-linecap="round">`
    + `<line x1="0" y1="-${r}" x2="0" y2="${r}"/><line x1="-${r}" y1="0" x2="${r}" y2="0"/>`
    + `<line x1="-${d}" y1="-${d}" x2="${d}" y2="${d}"/><line x1="${d}" y1="-${d}" x2="-${d}" y2="${d}"/>`
    + `</g></g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="220" viewBox="0 0 ${W} 220" role="img" aria-labelledby="gazette-err-title">`
    + `<title id="gazette-err-title">Gazette — ${esc(info.headline)}</title>`
    + `<rect width="${W}" height="220" fill="${t.bg}"/>`
    + `<text x="24" y="36" font-family="${MONO}" font-size="10" letter-spacing="1.5" fill="${t.accentDeep}">GAZETTE — STOP PRESS</text>`
    + `<text x="696" y="36" text-anchor="end" font-family="${MONO}" font-size="10" letter-spacing="1.5" fill="${t.muted}">${esc(dateStr)}</text>`
    + `<line x1="24" y1="44" x2="696" y2="44" stroke="${t.rule}" stroke-width="1"/>`
    + `<text x="24" y="96" font-family="${MONO}" font-size="10" letter-spacing="1.7" fill="${t.accentDeep}">${esc(info.kicker)}</text>`
    + `<text x="24" y="142" font-family="${SERIF}" font-size="38" font-weight="700" fill="${t.ink}">${esc(info.headline)}</text>`
    + star
    + msgSvg
    + `</svg>`;
}

/* ------------------------------------------------------------------ */
/* worker                                                              */
/* ------------------------------------------------------------------ */

function responseHeaders(extra) {
  return Object.assign({ 'X-Content-Type-Options': 'nosniff' }, extra);
}

export default {
  async fetch(request, env = {}, ctx = {}) {
    const url = new URL(request.url);
    const method = String(request.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const head = method === 'HEAD';
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/') {
      return new Response(head ? null : renderLanding(url.origin), {
        headers: responseHeaders({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' })
      });
    }
    if (path === '/healthz') {
      return new Response(head ? null : 'ok', {
        headers: responseHeaders({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
      });
    }
    if (path === '/favicon.svg') {
      return new Response(head ? null : renderFavicon(), {
        headers: responseHeaders({ 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' })
      });
    }
    if (path === '/og.png') {
      return new Response(head ? null : OG_PNG, {
        headers: responseHeaders({ 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' })
      });
    }
    if (path === '/robots.txt') {
      return new Response(head ? null : `User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`, {
        headers: responseHeaders({ 'Content-Type': 'text/plain; charset=utf-8' })
      });
    }
    if (path === '/sitemap.xml') {
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`
        + `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`
        + `<url><loc>${url.origin}/</loc></url>`
        + `</urlset>\n`;
      return new Response(head ? null : sitemap, {
        headers: responseHeaders({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' })
      });
    }

    const match = path.match(/^\/u\/([^/]+?)(?:\.svg)?$/i);
    if (!match) {
      return new Response(head ? null : 'Not found', {
        status: 404,
        headers: responseHeaders({ 'Content-Type': 'text/plain; charset=utf-8' })
      });
    }

    let login;
    try {
      login = decodeURIComponent(match[1]);
    } catch (err) {
      login = match[1];
    }
    const editionName = normalizeEdition(url.searchParams.get('edition'));

    const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;
    let cacheKey = null;
    if (cache) {
      cacheKey = new Request(`https://gazette.internal/u/${encodeURIComponent(login.toLowerCase())}.svg?edition=${editionName}`, { method: 'GET' });
      try {
        const hit = await cache.match(cacheKey);
        if (hit) {
          const headers = new Headers(hit.headers);
          headers.set('X-Content-Type-Options', 'nosniff');
          return new Response(head ? null : await hit.text(), { status: hit.status, headers });
        }
      } catch (err) {
        cacheKey = null;
      }
    }

    let svg;
    let cacheSeconds = 1800;
    if (!isValidLogin(login)) {
      svg = renderError('invalid', { login, editionName });
      cacheSeconds = 300;
    } else {
      try {
        const result = await fetchGazetteData(login, env);
        if (result && result.notFound) {
          svg = renderError('notFound', { login, editionName });
          cacheSeconds = 300;
        } else {
          svg = renderGazette(result, editionName);
        }
      } catch (err) {
        console.error('gazette: front page failed for @' + login + ': ' + (err && err.message ? err.message : String(err)));
        svg = renderError('apiError', { login, editionName });
        cacheSeconds = 60;
      }
    }

    const headers = responseHeaders({
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`
    });

    if (cache && cacheKey) {
      try {
        const cacheable = new Response(svg, { status: 200, headers });
        const putPromise = cache.put(cacheKey, cacheable).catch(() => {});
        if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(putPromise);
      } catch (err) { /* cache is best effort */ }
    }

    return new Response(head ? null : svg, { status: 200, headers });
  }
};
