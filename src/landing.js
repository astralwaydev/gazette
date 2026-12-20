const STAR = `<svg class="brand-star" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g transform="translate(16 16)" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" fill="none"><line x1="0" y1="-11" x2="0" y2="11"/><line x1="-11" y1="0" x2="11" y2="0"/><line x1="-7.8" y1="-7.8" x2="7.8" y2="7.8"/><line x1="7.8" y1="-7.8" x2="-7.8" y2="7.8"/></g></svg>`;

function escHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CSS = `
:root {
  --paper: #f3efe6;
  --paper-2: #ece7db;
  --paper-3: #e5dfd1;
  --ink: #16140f;
  --ink-soft: #3f3b33;
  --muted: #6b6457;
  --rule: #c2b9a6;
  --accent: #c4451f;
  --accent-deep: #a3371a;
  --serif: 'Instrument Serif', Georgia, 'Times New Roman', serif;
  --sans: 'IBM Plex Sans', -apple-system, 'Segoe UI', Roboto, sans-serif;
  --mono: 'IBM Plex Mono', Consolas, Menlo, 'DejaVu Sans Mono', monospace;
  --max: 1120px;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: var(--sans); font-size: 16px; line-height: 1.55; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
a { color: inherit; text-decoration-thickness: 1px; text-underline-offset: 3px; }
a:hover { color: var(--accent-deep); }
img { max-width: 100%; }
.wrap { width: 100%; max-width: var(--max); margin: 0 auto; padding-left: 28px; padding-right: 28px; position: relative; }
.skip { position: absolute; left: -9999px; top: 0; background: var(--ink); color: var(--paper); padding: 10px 16px; font-family: var(--mono); font-size: 12px; z-index: 30; }
.skip:focus { left: 16px; top: 16px; }

/* header */
.site-head { position: sticky; top: 0; z-index: 20; background: rgba(243, 239, 230, 0.92); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border-bottom: 1px solid var(--rule); }
.head-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; height: 64px; }
.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; font-family: var(--mono); font-weight: 500; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink); }
.brand-star { width: 18px; height: 18px; color: var(--accent); flex: 0 0 auto; }
.nav { display: flex; align-items: center; gap: 26px; }
.nav a { font-family: var(--mono); font-size: 11.5px; letter-spacing: 0.1em; text-transform: uppercase; text-decoration: none; color: var(--ink-soft); padding: 4px 0; border-bottom: 1px solid transparent; transition: color 0.18s, border-color 0.18s; }
.nav a:hover { color: var(--ink); border-bottom-color: var(--accent); }
.nav .nav-ext { color: var(--accent-deep); }

/* hero */
.hero { padding-top: clamp(54px, 8.6vw, 108px); padding-bottom: clamp(34px, 5vw, 62px); }
.kicker { margin: 0 0 18px; font-family: var(--mono); font-size: 11.5px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: var(--accent-deep); display: flex; align-items: center; gap: 12px; }
.kicker::before { content: ""; width: 26px; height: 1px; background: currentColor; display: inline-block; opacity: 0.75; flex: 0 0 auto; }
h1 { font-family: var(--serif); font-weight: 400; font-size: clamp(2.9rem, 8.2vw, 6.5rem); line-height: 0.95; letter-spacing: -0.02em; margin: 0 0 26px; }
h1 em, h2 em { font-style: italic; color: var(--accent-deep); }
.lede { max-width: 62ch; font-size: clamp(1rem, 1.4vw, 1.14rem); color: var(--ink-soft); margin: 0 0 28px; }
.hero-meta { display: flex; flex-wrap: wrap; align-items: center; font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); row-gap: 8px; }
.hero-meta span { display: inline-flex; align-items: center; }
.hero-meta span + span::before { content: ""; width: 4px; height: 4px; background: var(--accent); display: inline-block; transform: rotate(45deg); margin: 0 14px; flex: 0 0 auto; }

/* press room */
.press { padding-bottom: clamp(46px, 7vw, 86px); }
.press-frame { border: 1.5px solid var(--ink); background: var(--paper-2); box-shadow: 8px 8px 0 rgba(22, 20, 15, 0.08); }
.press-bar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px 26px; padding: 16px 22px 18px; background: var(--paper-3); border-bottom: 1px solid var(--rule); }
.field { display: flex; flex-direction: column; gap: 6px; }
.label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); }
.handle-wrap { display: flex; align-items: center; background: var(--paper); border: 1px solid var(--rule); padding: 0 12px 0 10px; height: 40px; transition: border-color 0.18s, box-shadow 0.18s; }
.handle-wrap:focus-within { border-color: var(--ink); box-shadow: 0 0 0 2px rgba(196, 69, 31, 0.18); }
.at { font-family: var(--serif); font-size: 25px; color: var(--accent-deep); line-height: 1; margin-right: 1px; transform: translateY(1px); }
#handle { border: 0; background: transparent; font-family: var(--serif); font-size: 24px; color: var(--ink); width: 172px; outline: none; padding: 0 2px; line-height: 1; letter-spacing: 0.01em; }
.seg { display: inline-flex; }
.ed-btn { appearance: none; -webkit-appearance: none; height: 40px; border: 1px solid var(--rule); margin-left: -1px; background: var(--paper); color: var(--ink-soft); font-family: var(--mono); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; padding: 0 15px; cursor: pointer; transition: background 0.18s, color 0.18s, border-color 0.18s; position: relative; }
.ed-btn:first-child { margin-left: 0; }
.ed-btn:hover:not(.is-active) { background: var(--paper-3); color: var(--ink); z-index: 1; }
.ed-btn.is-active { background: var(--ink); border-color: var(--ink); color: var(--paper); z-index: 2; }
.ed-btn:focus-visible, .copy:focus-visible, .btn-ink:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.live { margin-left: auto; display: flex; align-items: center; gap: 10px; font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.06em; color: var(--muted); line-height: 1.45; max-width: 300px; padding-bottom: 9px; }
.live-dot { position: relative; flex: 0 0 auto; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
.live-dot::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 1px solid var(--accent); opacity: 0; animation: ping 2.4s ease-out infinite; }
.sheet { padding: clamp(16px, 2.6vw, 30px); background: var(--paper-2); }
.sheet img { display: block; width: 100%; max-width: 720px; height: auto; aspect-ratio: 720 / 440; margin: 0 auto; border: 1px solid var(--rule); background: var(--paper); box-shadow: 0 24px 44px -30px rgba(22, 20, 15, 0.55), 0 2px 0 rgba(22, 20, 15, 0.08); }
.snippet-row { display: flex; flex-wrap: wrap; align-items: stretch; gap: 12px; padding: 16px 22px 20px; }
.snippet { flex: 1 1 380px; margin: 0; padding: 13px 14px; background: var(--paper); border: 1px solid var(--rule); font-family: var(--mono); font-size: 11.5px; line-height: 1.55; color: var(--ink-soft); overflow-x: auto; white-space: pre; min-height: 46px; display: flex; align-items: center; }
.copy { flex: 0 0 auto; border: 1px solid var(--ink); background: var(--ink); color: var(--paper); font-family: var(--mono); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; padding: 0 20px; min-height: 46px; cursor: pointer; transition: background 0.18s, border-color 0.18s; }
.copy:hover { background: var(--accent-deep); border-color: var(--accent-deep); }
.small { margin: 16px 0 0; font-family: var(--mono); font-size: 10.5px; line-height: 1.7; letter-spacing: 0.03em; color: var(--muted); max-width: 84ch; }
.small code, .notes code { font-family: var(--mono); font-size: 0.95em; color: var(--ink-soft); background: rgba(22, 20, 15, 0.06); padding: 1px 5px; white-space: nowrap; }

/* sections */
h2 { font-family: var(--serif); font-weight: 400; font-size: clamp(2.1rem, 4.6vw, 3.6rem); line-height: 1; letter-spacing: -0.015em; margin: 0; }
.sec-head { margin-bottom: clamp(26px, 4vw, 44px); }
.sec-head .kicker { margin-bottom: 14px; }
.how { padding-top: clamp(30px, 4vw, 50px); padding-bottom: clamp(46px, 7vw, 84px); }
.steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--rule); }
.steps li { padding: 22px 28px 6px; }
.steps li:first-child { padding-left: 0; }
.steps li:last-child { padding-right: 0; }
.steps li + li { border-left: 1px solid var(--rule); }
.step-n { display: block; font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.16em; color: var(--accent-deep); margin-bottom: 18px; }
.steps h3 { font-family: var(--serif); font-weight: 400; font-size: 1.7rem; line-height: 1.1; letter-spacing: -0.01em; margin: 0 0 10px; }
.steps p { margin: 0; color: var(--ink-soft); font-size: 0.95rem; max-width: 34ch; }

.editions { background: var(--paper-2); border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); padding-top: clamp(44px, 6vw, 76px); padding-bottom: clamp(46px, 6vw, 80px); }
.ed-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.ed-grid figure { margin: 0; }
.ed-grid img { display: block; width: 100%; height: auto; aspect-ratio: 720 / 440; border: 1px solid var(--rule); background: var(--paper); box-shadow: 0 16px 30px -24px rgba(22, 20, 15, 0.5); }
.ed-grid figcaption { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-top: 10px; font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; color: var(--muted); }
.ed-grid figcaption span { color: var(--ink); font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; }
.editions .small { margin-top: 24px; }

.notes { padding-top: clamp(50px, 7vw, 92px); padding-bottom: clamp(54px, 7vw, 96px); }
.notes-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(28px, 5vw, 72px); align-items: start; }
.notes-body p { margin: 0 0 18px; color: var(--ink-soft); font-size: 1rem; max-width: 58ch; }
.checklist { list-style: none; margin: 0 0 8px; padding: 0; border-top: 1px solid var(--rule); }
.checklist li { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--rule); color: var(--ink-soft); font-size: 0.95rem; line-height: 1.5; }
.checklist .tick { color: var(--accent-deep); font-family: var(--mono); font-size: 13px; flex: 0 0 auto; line-height: 1.45; }
.checklist li > span:last-child { flex: 1 1 auto; min-width: 0; }
.notes-cta { margin: 26px 0 0; }
.btn-ink { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; background: var(--ink); color: var(--paper); font-family: var(--mono); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; padding: 14px 20px; border: 1px solid var(--ink); transition: background 0.18s, border-color 0.18s, color 0.18s; }
.btn-ink:hover { background: var(--accent-deep); border-color: var(--accent-deep); color: var(--paper); }

/* footer */
.site-foot { border-top: 1px solid var(--ink); background: var(--paper-2); }
.foot-inner { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px 24px; padding-top: 26px; padding-bottom: 10px; font-size: 0.9rem; color: var(--ink-soft); }
.foot-inner p { margin: 0; }
.foot-inner strong { font-family: var(--serif); font-weight: 400; font-size: 1.2rem; letter-spacing: 0.01em; }
.foot-links { font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.foot-links a { text-decoration: none; }
.foot-links a:hover { text-decoration: underline; }
.foot-note { padding-top: 6px; padding-bottom: 28px; font-family: var(--mono); font-size: 10px; letter-spacing: 0.06em; color: var(--muted); }
.foot-note p { margin: 0; }

@keyframes ping { 0% { transform: scale(0.5); opacity: 0.7; } 70%, 100% { transform: scale(1.6); opacity: 0; } }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes spin-slow { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: no-preference) {
  .hero > * { animation: rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  .hero > *:nth-child(2) { animation-delay: 0.08s; }
  .hero > *:nth-child(3) { animation-delay: 0.16s; }
  .hero > *:nth-child(4) { animation-delay: 0.24s; }
  .brand-star { animation: spin-slow 26s linear infinite; }
}

@media (max-width: 900px) {
  .steps { grid-template-columns: 1fr; }
  .steps li { padding: 20px 0 18px; }
  .steps li + li { border-left: 0; border-top: 1px solid var(--rule); }
  .steps p { max-width: 54ch; }
  .ed-grid { grid-template-columns: 1fr; gap: 28px; }
  .ed-grid figure { max-width: 640px; }
  .notes-grid { grid-template-columns: 1fr; gap: 26px; }
  .live { margin-left: 0; max-width: none; padding-bottom: 0; }
}

@media (max-width: 720px) {
  .wrap { padding-left: 20px; padding-right: 20px; }
  .head-inner { height: 58px; }
  .nav { gap: 16px; }
  .nav a:not(.nav-ext) { display: none; }
  .hero { padding-top: 46px; }
  .press-frame { box-shadow: 5px 5px 0 rgba(22, 20, 15, 0.08); }
  .press-bar { padding: 14px 16px 16px; gap: 14px 18px; }
  .field { flex: 1 1 100%; }
  #handle { width: 100%; }
  .handle-wrap { max-width: 100%; }
  .seg { width: 100%; }
  .ed-btn { flex: 1 1 0; padding: 0 8px; }
  .sheet { padding: 12px; }
  .snippet-row { padding: 14px 16px 16px; }
  .snippet { flex: 1 1 100%; white-space: pre-wrap; overflow-wrap: anywhere; }
  .copy { flex: 1 1 100%; min-height: 44px; }
  .foot-inner { padding-top: 22px; padding-bottom: 8px; }
  .foot-note { padding-bottom: 24px; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
`;

export function renderLanding(origin) {
  const base = String(origin || 'https://gazette.astralwaydev.workers.dev').replace(/\/+$/, '');
  const initialHandle = 'astralwaydev';
  const initialUrl = `${base}/u/${initialHandle}.svg`;
  const initialSnippet = escHtml(`![Gazette front page for @${initialHandle}](${initialUrl})`);
  const initialAlt = escHtml(`Gazette front page preview for @${initialHandle} (paper edition)`);
  const star = STAR;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Gazette',
    url: `${base}/`,
    description: 'Gazette turns any public GitHub profile into a live, animated newspaper front page for your README. Three editions, one line of markdown, zero setup.',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://opensource.org/licenses/MIT',
    codeRepository: 'https://github.com/astralwaydev/gazette',
    image: `${base}/og.png`
  });

  const js = [
    "(function () {",
    "  var ORIGIN = " + JSON.stringify(base) + ";",
    "  var input = document.getElementById('handle');",
    "  var preview = document.getElementById('preview');",
    "  var snippet = document.getElementById('snippet');",
    "  var status = document.getElementById('status');",
    "  var copyBtn = document.getElementById('copy');",
    "  var edBtns = Array.prototype.slice.call(document.querySelectorAll('.ed-btn'));",
    "  var edition = 'paper';",
    "  var timer = null;",
    "",
    "  function cleanHandle(raw) {",
    "    return String(raw || '').replace(/^@+/, '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39);",
    "  }",
    "  function urlFor(handle, ed) {",
    "    var base = ORIGIN + '/u/' + encodeURIComponent(handle) + '.svg';",
    "    return ed === 'paper' ? base : base + '?edition=' + ed;",
    "  }",
    "  function apply() {",
    "    var handle = cleanHandle(input.value);",
    "    if (input.value !== handle) input.value = handle;",
    "    if (!handle) {",
    "      status.textContent = 'Type a GitHub handle to set the front page.';",
    "      return;",
    "    }",
    "    var url = urlFor(handle, edition);",
    "    if (preview.getAttribute('src') !== url) preview.setAttribute('src', url);",
    "    preview.alt = 'Gazette front page preview for @' + handle + ' (' + edition + ' edition)';",
    "    snippet.textContent = '![Gazette front page for @' + handle + '](' + url + ')';",
    "    status.textContent = 'Showing @' + handle + ' — ' + edition + ' edition.';",
    "  }",
    "  input.addEventListener('input', function () {",
    "    clearTimeout(timer);",
    "    timer = setTimeout(apply, 320);",
    "  });",
    "  edBtns.forEach(function (btn) {",
    "    btn.addEventListener('click', function () {",
    "      edition = btn.getAttribute('data-edition') || 'paper';",
    "      edBtns.forEach(function (b) {",
    "        var on = b === btn;",
    "        b.classList.toggle('is-active', on);",
    "        b.setAttribute('aria-pressed', on ? 'true' : 'false');",
    "      });",
    "      apply();",
    "    });",
    "  });",
    "  preview.addEventListener('error', function () {",
    "    status.textContent = 'Could not load that handle — check the spelling and try again.';",
    "  });",
    "  function fallbackCopy(text) {",
    "    var ta = document.createElement('textarea');",
    "    ta.value = text;",
    "    ta.setAttribute('readonly', '');",
    "    ta.style.position = 'fixed';",
    "    ta.style.opacity = '0';",
    "    document.body.appendChild(ta);",
    "    ta.select();",
    "    try { document.execCommand('copy'); } catch (e) {}",
    "    document.body.removeChild(ta);",
    "  }",
    "  copyBtn.addEventListener('click', function () {",
    "    var text = snippet.textContent;",
    "    var label = copyBtn.textContent;",
    "    function done() {",
    "      copyBtn.textContent = 'Copied';",
    "      setTimeout(function () { copyBtn.textContent = label; }, 1600);",
    "    }",
    "    if (navigator.clipboard && navigator.clipboard.writeText) {",
    "      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });",
    "    } else {",
    "      fallbackCopy(text);",
    "      done();",
    "    }",
    "  });",
    "  apply();",
    "})();"
  ].join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gazette — your GitHub profile, printed as a front page</title>
<meta name="description" content="Gazette turns any public GitHub profile into a live, animated newspaper front page for your README. Three editions, one line of markdown, zero setup.">
<meta name="theme-color" content="#f3efe6">
<link rel="canonical" href="${escHtml(base)}/">
<meta property="og:site_name" content="Gazette">
<meta property="og:title" content="Gazette — your GitHub profile, printed as a front page">
<meta property="og:description" content="A live, animated editorial front page for your GitHub README. Three editions, one line of markdown.">
<meta property="og:type" content="website">
<meta property="og:url" content="${escHtml(base)}/">
<meta property="og:image" content="${escHtml(base)}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Gazette — your GitHub profile, printed as a front page">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Gazette — your GitHub profile, printed as a front page">
<meta name="twitter:description" content="A live, animated editorial front page for your GitHub README. Three editions, one line of markdown.">
<meta name="twitter:image" content="${escHtml(base)}/og.png">
<script type="application/ld+json">${jsonLd}</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<a class="skip" href="#press">Skip to the press room</a>

<header class="site-head">
  <div class="wrap head-inner">
    <a class="brand" href="/" aria-label="Gazette home">${star}<span>Gazette</span></a>
    <nav class="nav" aria-label="Primary">
      <a href="#press">Press room</a>
      <a href="#how">How it works</a>
      <a href="#editions">Editions</a>
      <a href="#notes">Notes</a>
      <a class="nav-ext" href="https://github.com/astralwaydev/gazette" target="_blank" rel="noopener">GitHub ↗</a>
    </nav>
  </div>
</header>

<main>
  <section class="hero wrap">
    <p class="kicker">Open source · GitHub README widget</p>
    <h1>Your GitHub profile,<br>printed as <em>a front page.</em></h1>
    <p class="lede">Gazette reads a public GitHub profile and typesets it as a live, animated newspaper — masthead, lead story, by-the-numbers sidebar and all. Paste one line of markdown and your README gets a front page that keeps up with your work.</p>
    <div class="hero-meta">
      <span>SMIL animated</span><span>Three editions</span><span>No keys or signup</span><span>MIT licensed</span>
    </div>
  </section>

  <section class="press wrap" id="press" aria-label="Press room">
    <div class="press-frame">
      <div class="press-bar">
        <div class="field">
          <label class="label" for="handle">GitHub handle</label>
          <div class="handle-wrap"><span class="at" aria-hidden="true">@</span><input id="handle" name="handle" type="text" value="${initialHandle}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="39"></div>
        </div>
        <div class="field">
          <span class="label" id="edlabel">Edition</span>
          <div class="seg" role="group" aria-labelledby="edlabel">
            <button class="ed-btn is-active" type="button" data-edition="paper" aria-pressed="true">Paper</button>
            <button class="ed-btn" type="button" data-edition="ink" aria-pressed="false">Ink</button>
            <button class="ed-btn" type="button" data-edition="vermilion" aria-pressed="false">Vermilion</button>
          </div>
        </div>
        <div class="live"><span class="live-dot" aria-hidden="true"></span><span id="status" role="status">Showing @${initialHandle} — paper edition.</span></div>
      </div>
      <div class="sheet">
        <img id="preview" src="${escHtml(initialUrl)}" width="720" height="440" alt="${initialAlt}">
      </div>
      <div class="snippet-row">
        <pre class="snippet" id="snippet" aria-label="Markdown embed code">${initialSnippet}</pre>
        <button class="copy" id="copy" type="button">Copy markdown</button>
      </div>
    </div>
    <p class="small">Works anywhere Markdown renders images — GitHub READMEs, issues, wikis and profile pages. GitHub's image proxy caches the SVG, so edits reach readers within about 30 minutes.</p>
  </section>

  <section class="how wrap" id="how" aria-labelledby="how-title">
    <div class="sec-head">
      <p class="kicker">How it works</p>
      <h2 id="how-title">Three steps to <em>press.</em></h2>
    </div>
    <ol class="steps">
      <li>
        <span class="step-n">01</span>
        <h3>Swap the handle</h3>
        <p>Type any public GitHub username in the press room. The preview updates as you type, in the edition you pick.</p>
      </li>
      <li>
        <span class="step-n">02</span>
        <h3>Copy one line</h3>
        <p>Grab the generated Markdown snippet and paste it wherever an image is welcome — your profile README is the natural front page.</p>
      </li>
      <li>
        <span class="step-n">03</span>
        <h3>Let it go to press</h3>
        <p>Each request reads the profile and repositories from GitHub and caches the result for 30 minutes. Push code, refresh, reprint.</p>
      </li>
    </ol>
  </section>

  <section class="editions" id="editions" aria-labelledby="editions-title">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker">Editions</p>
        <h2 id="editions-title">Same news, <em>three inks.</em></h2>
      </div>
      <div class="ed-grid">
        <figure>
          <img src="${escHtml(base)}/u/astralwaydev.svg" width="720" height="440" alt="Gazette paper edition for @astralwaydev">
          <figcaption><span>Paper</span> default edition</figcaption>
        </figure>
        <figure>
          <img src="${escHtml(base)}/u/astralwaydev.svg?edition=ink" width="720" height="440" alt="Gazette ink edition for @astralwaydev">
          <figcaption><span>Ink</span> ?edition=ink</figcaption>
        </figure>
        <figure>
          <img src="${escHtml(base)}/u/astralwaydev.svg?edition=vermilion" width="720" height="440" alt="Gazette vermilion edition for @astralwaydev">
          <figcaption><span>Vermilion</span> ?edition=vermilion</figcaption>
        </figure>
      </div>
      <p class="small">Pick an edition in the snippet by adding the query string: <code>/u/your-handle.svg?edition=ink</code>.</p>
    </div>
  </section>

  <section class="notes wrap" id="notes" aria-labelledby="notes-title">
    <div class="notes-grid">
      <div>
        <p class="kicker">Notes from the desk</p>
        <h2 id="notes-title">Printed live from <em>GitHub.</em></h2>
      </div>
      <div class="notes-body">
        <p>Gazette is one Cloudflare Worker with no database and no tracking. It calls the public GitHub API for your profile and repositories, reads your yearly contribution count from your public contributions graph, and sets the whole front page as a single self-contained SVG.</p>
        <ul class="checklist">
          <li><span class="tick" aria-hidden="true">✓</span><span>Pure SMIL animation — no JavaScript inside the SVG, so it runs through GitHub's camo image proxy.</span></li>
          <li><span class="tick" aria-hidden="true">✓</span><span>The lead story, deck and byline come from your most recently pushed public repository, forks excluded.</span></li>
          <li><span class="tick" aria-hidden="true">✓</span><span>The sidebar reports repositories, stars, followers, yearly contributions and your top three languages.</span></li>
          <li><span class="tick" aria-hidden="true">✓</span><span>Cached at the edge for 30 minutes; unknown handles and API hiccups get their own printed correction.</span></li>
          <li><span class="tick" aria-hidden="true">✓</span><span>Self-host it: fork the repo, optionally add a <code>GITHUB_TOKEN</code> secret for higher API limits, and deploy on your own Cloudflare account.</span></li>
        </ul>
        <p class="notes-cta"><a class="btn-ink" href="https://github.com/astralwaydev/gazette" target="_blank" rel="noopener">Read the source on GitHub ↗</a></p>
      </div>
    </div>
  </section>
</main>

<footer class="site-foot">
  <div class="wrap foot-inner">
    <p><strong>Gazette</strong> — a live newspaper widget by <a href="https://github.com/astralwaydev">ASTRAL DEV</a>.</p>
    <p class="foot-links"><a href="https://github.com/astralwaydev">GitHub</a> · <a href="https://portfolio.astralwaydev.workers.dev">Portfolio</a> · <a href="https://github.com/astralwaydev/gazette">Source</a></p>
  </div>
  <div class="wrap foot-note"><p>Not affiliated with GitHub. Typeset from public data in Georgia, IBM Plex and system mono. MIT license.</p></div>
</footer>

<script>
${js}
</script>
</body>
</html>`;
}

export function renderFavicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#f3efe6"/><g transform="translate(16 16)" stroke="#c4451f" stroke-width="2.6" stroke-linecap="round"><line x1="0" y1="-9" x2="0" y2="9"/><line x1="-9" y1="0" x2="9" y2="0"/><line x1="-6.4" y1="-6.4" x2="6.4" y2="6.4"/><line x1="6.4" y1="-6.4" x2="-6.4" y2="6.4"/></g></svg>`;
}
