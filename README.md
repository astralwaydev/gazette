# Gazette

**Your GitHub profile, printed as a live, animated front page for your README.**

[![tests](https://img.shields.io/github/actions/workflow/status/astralwaydev/gazette/ci.yml?branch=main&label=tests&labelColor=16140f&color=c4451a)](https://github.com/astralwaydev/gazette/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/astralwaydev/gazette?label=release&labelColor=16140f&color=c4451a)](https://github.com/astralwaydev/gazette/releases)
[![stars](https://img.shields.io/github/stars/astralwaydev/gazette?label=stars&labelColor=16140f&color=c4451a)](https://github.com/astralwaydev/gazette/stargazers)
[![license](https://img.shields.io/github/license/astralwaydev/gazette?label=license&labelColor=16140f&color=c4451a)](LICENSE)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-c4451a?labelColor=16140f&logo=cloudflare&logoColor=white)

![Gazette — your GitHub profile, printed as a front page](assets/og.png)

[Live press room](https://gazette.astralwaydev.workers.dev) · [Embed](#embed) · [Editions](#editions) · [Press room](#press-room) · [Deploy your own](#deploy-your-own) · [Routes](#routes)

One line of Markdown turns any public GitHub profile into a newspaper front page: a big masthead, a lead story pulled from the most recently pushed repository, a by-the-numbers sidebar and a spinning press star. The whole paper is a single self-contained SVG, animated with SMIL only, so it renders through GitHub's camo image proxy without a single line of JavaScript.

![Gazette front page for @astralwaydev — paper edition](https://gazette.astralwaydev.workers.dev/u/astralwaydev.svg)

## Why Gazette

- **No setup for the embed.** No signup, no API key, no workflow to install. One Markdown image line is the whole integration.
- **Alive on GitHub.** SMIL animation plays through camo: the live dot pulses, the press star turns, and nothing needs scripting.
- **Typeset, not templated.** Georgia advance widths were measured in Chrome and baked into `src/glyphs.js`, so every headline, deck and caption wraps, shrinks or ellipsizes before it can overflow its column.
- **Always current.** The front page is rebuilt from live profile data and cached for 30 minutes at the edge, so new repositories, stars and bios show up on their own.
- **Corrections, never broken images.** Unknown handles, typos and GitHub hiccups still return a `200` SVG with a printed correction card.

## Embed

Paste one line into any Markdown file:

```markdown
![Gazette front page for @astralwaydev](https://gazette.astralwaydev.workers.dev/u/astralwaydev.svg)
```

Replace `astralwaydev` with any public GitHub username. It works anywhere Markdown renders images: profile READMEs, project READMEs, issues, wikis and comment threads.

## Editions

Pick an edition with the `edition` query string:

| Paper — default | Ink — `?edition=ink` | Vermilion — `?edition=vermilion` |
| :---: | :---: | :---: |
| <img src="https://gazette.astralwaydev.workers.dev/u/astralwaydev.svg" width="260" alt="Gazette paper edition for @astralwaydev"> | <img src="https://gazette.astralwaydev.workers.dev/u/astralwaydev.svg?edition=ink" width="260" alt="Gazette ink edition for @astralwaydev"> | <img src="https://gazette.astralwaydev.workers.dev/u/astralwaydev.svg?edition=vermilion" width="260" alt="Gazette vermilion edition for @astralwaydev"> |

```markdown
![Gazette front page for @astralwaydev — ink edition](https://gazette.astralwaydev.workers.dev/u/astralwaydev.svg?edition=ink)
```

## What gets printed

Every request reads public data and composes a 720 × 440 front page:

- **Dateline**: `LIVE FROM GITHUB` with the profile's location and today's date (UTC), plus a pulsing live dot.
- **Masthead**: the display name, auto-fitted in Georgia bold with a slowly rotating press star.
- **Tagline**: the profile bio in italic, auto-fitted to a single line.
- **Lead story**: `{NAME} ships {repo}` for the most recently pushed public repository (forks excluded). The deck is the repository description, falling back to the bio; the byline is the repository path and the month it was last pushed.
- **Also inside**: up to two more recently pushed public repositories, one line each.
- **By the numbers**: public repositories, total stars, followers and yearly contributions.
- **In this edition**: the three most used languages across public repositories, with repository counts.
- **Classifieds**: the profile's website (or GitHub URL), or `OPEN TO WORK` when the profile is marked hireable. The colophon on the right is this Worker's own address.

## Press room

The landing page is a live press room: type a GitHub handle, pick an edition, watch the front page change and copy the Markdown.

![Gazette landing page — type a GitHub handle, pick an edition, copy the markdown](assets/landing.png)

## Deploy your own

You need a Cloudflare account and Node.js 18+.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/astralwaydev/gazette)

Or from the command line:

```bash
npm install
npx wrangler deploy                     # deploy to your Cloudflare account
npx wrangler secret put GITHUB_TOKEN    # strongly recommended in production: read-only token, 5,000 req/hour
npm run dev                             # local dev server
```

`wrangler.jsonc` deploys the Worker as `gazette`; rename it there to use your own Workers subdomain or custom domain. The landing page and embed URLs use the request origin, so `*.workers.dev` and custom domains both work without configuration.

## Routes

| Route | Response |
| --- | --- |
| `GET /` | Landing page with a live press room |
| `GET /u/:username.svg` | Front-page SVG for a GitHub handle; optional `?edition=paper\|ink\|vermilion` (default `paper`) |
| `GET /og.png` | 1200 × 630 social card for the landing page |
| `GET /favicon.svg` | Press star favicon |
| `GET /robots.txt` | Crawl policy with sitemap pointer |
| `GET /sitemap.xml` | Sitemap listing the landing page |
| `GET /healthz` | `ok` |

Unknown handles, malformed handles and GitHub API failures still return a `200` SVG, a printed correction such as *"No such reader."* or *"Today's edition is late."*, so an embed never turns into a broken image icon.

## How it reads GitHub

- Profile: `GET https://api.github.com/users/{login}`
- Repositories: `GET https://api.github.com/users/{login}/repos?per_page=100&sort=pushed`
- Contributions: scraped for the yearly total from the public summary at `https://github.com/users/{login}/contributions`, the same figure shown on the profile.

Responses are cached with the Workers Cache API for 30 minutes (5 minutes for corrections, 60 seconds for GitHub API errors). Locally, no API key is required: unauthenticated GitHub API calls are limited to 60 per hour per IP. On Cloudflare Workers the egress IPs are shared, so that quota is often already spent; set the `GITHUB_TOKEN` secret in production (a read-only token for public repositories is enough) to raise the limit to 5,000 per hour.

Known limits: only the first 100 public repositories are counted, and the contribution scrape is unofficial, so the fourth sidebar tile falls back to the following count if GitHub changes its markup.

## Design notes

- **No scripts inside the SVG.** Only SMIL (`<animate>`, `<animateTransform>`), system serif and mono stacks, and vector shapes.
- **Three inks.** The `paper`, `ink` and `vermilion` palettes live in `EDITIONS` in `src/index.js`.
- **One file for the page, one for the newsstand.** `src/index.js` holds data fetching, fitting, SVG rendering and routing; `src/landing.js` holds the landing page, social metadata and favicon.
- **Printed corrections.** Every failure mode gets a typographic card rather than a stack trace.
- **No runtime dependencies.** The Worker is plain ES modules; the test suite runs on Node's built-in runner.

## Tests

```bash
node --test
```

The suite stubs `fetch` and covers routing, static assets, all three editions, correction cards, HTML escaping and SVG constraints (no scripts, no event handlers). CI runs it on every push and pull request.

## Contributing

Issues and pull requests are welcome. Ideas that would fit the paper: new editions, a compact 400 × 200 embed, better language coverage, and extra bylines. Keep the SVG script-free, add a test for behaviour changes, and run `node --test` before opening a PR.

If Gazette printed your front page, a star helps other developers find it.

## License

MIT © [ASTRAL DEV](https://github.com/astralwaydev). Not affiliated with GitHub.
