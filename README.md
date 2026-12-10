![Obscura — HyloStudio](assets/banner.svg)

# Obscura

[![npm](https://img.shields.io/npm/v/@hylostudio/obscura?color=171a24)](https://www.npmjs.com/package/@hylostudio/obscura) ![License](https://img.shields.io/badge/license-MIT-171a24) ![Node](https://img.shields.io/badge/node-%3E%3D18-171a24)

Obscura blocks known AI crawlers and site-downloader tools on your website, writes a matching `robots.txt`, and adds a small browser script that stops Ctrl+S / Cmd+S and shows a message instead.

It has no dependencies and works with Express, Next.js, Cloudflare Workers (or anything that uses the Fetch `Request`/`Response` API), React, and plain HTML.

It's a deterrent, not real protection. Read [Limitations](#limitations) before relying on it.

## Install

```sh
npm install @hylostudio/obscura
```

Needs Node.js 18 or newer.

## Quick start

There are two independent parts. Use one or both.

### 1. Block crawlers on your server

```js
import { createGuard } from '@hylostudio/obscura';

const guard = createGuard({ brand: 'My website' });

app.use(guard.middleware); // Express: add this before your routes and static files
```

Requests whose `User-Agent` matches a blocked bot get a `403` page with `Cache-Control: private, no-store`. Everything else passes through, with `TDM-Reservation` and `X-Robots-Tag: noai, noimageai` headers added.

For Fetch-style servers, use `guard.response(request)` instead. It returns a `Response` to send back, or `null` if the request is fine:

```js
const blocked = guard.response(request);
if (blocked) return blocked;
```

Next.js middleware and Cloudflare Worker examples are in [docs/integrations.md](docs/integrations.md).

### 2. Generate `robots.txt` and the browser script

Copy [examples/obscura.config.json](examples/obscura.config.json) to your project root and edit it, then run:

```sh
npx obscura generate obscura.config.json public
```

This writes three files into `public/`:

- `robots.txt`: your base rules plus a `Disallow: /` entry for every blocked bot
- `s.js`: the browser script
- `obscura-denied.html`: the 403 page, if you want to serve it yourself

The command fails instead of overwriting a file that already exists. If you already have a `robots.txt`, move it aside and put its rules into `robotsBase` in the config (see below) so they end up in the generated file.

Then load the script on your pages:

```html
<script src="/s.js" defer></script>
```

If you use React or Next.js, skip `s.js` and call `installProtection()` from `@hylostudio/obscura/browser` in an effect instead (example in [docs/integrations.md](docs/integrations.md)). Don't do both.

## What gets blocked

Each category can be switched on or off with the `policy` option. `true` means "block these".

| Category | Default | Bots |
| --- | --- | --- |
| `training` | on | GPTBot, ClaudeBot, CCBot, Bytespider, Amazonbot, Meta-ExternalAgent, anthropic-ai, cohere-ai, Diffbot |
| `search` | off | OAI-SearchBot, Claude-SearchBot, PerplexityBot |
| `personal` | on | ChatGPT-User, Claude-User, Perplexity-User, Meta-ExternalFetcher |
| `downloaders` | on | SaveWeb2Zip, HTTrack, WebCopier, WebZIP, SiteSucker, Website Downloader, Scrapy, Offline Explorer |
| `robotsOnly` | on | Google-Extended, Applebot-Extended |

`robotsOnly` entries are opt-out tokens that only exist in `robots.txt`. They don't show up as separate user agents in HTTP requests, so Obscura lists them in `robots.txt` but can't block them on the server.

Googlebot and Discordbot are not blocked. Matching is a case-insensitive substring check on the `User-Agent` header, and the lists above will go out of date. Add your own with `extraAgents`.

## Options

### `createGuard(options)`

| Option | Description |
| --- | --- |
| `brand` | Name shown on the 403 page. |
| `policy` | Categories to block, as described above. |
| `extraAgents` | Extra user-agent substrings to block. |
| `excludedPaths` | Paths that are never blocked, e.g. `/api/auth/callback`. Matches the exact path and everything below it. Useful for OAuth callbacks and webhooks. |

### Browser options

These go under `"browser"` in the config file, or straight into `installProtection()`.

| Option | Default | Description |
| --- | --- | --- |
| `canonical` | none | Your real site URL. |
| `allowedHosts` | `[]` | Other hostnames that are allowed to serve the site (staging, previews). `localhost` is always allowed. |
| `allowSubdomains` | `false` | Also allow subdomains of the allowed hosts. |
| `redirectCopies` | `false` | Redirect to `canonical` when the page is opened from a saved file or an unlisted host. |
| `preventSave` | `true` | Intercept Ctrl+S / Cmd+S. |
| `message` | `This page can't be saved` | Text of the notice. |
| `background`, `color`, `font` | dark blue, white | Notice styling. |
| `duration` | `2500` | How long the notice stays, in ms. |

Add every hostname you legitimately serve from to `allowedHosts` before turning on `redirectCopies`, or you'll redirect your own staging and preview sites. Redirects drop the query string and hash.

### Config file

```json
{
  "server": {
    "brand": "My Website",
    "policy": { "training": true, "search": false, "personal": true, "downloaders": true },
    "excludedPaths": ["/api/auth/callback"]
  },
  "browser": {
    "canonical": "https://example.com",
    "allowedHosts": ["preview.example.com"],
    "redirectCopies": false,
    "message": "My Website pages can't be saved"
  },
  "robotsBase": "User-agent: *\nAllow: /\n"
}
```

`robotsBase` is optional. It's the text placed at the top of the generated `robots.txt`, and defaults to allowing everything.

## Testing it

```sh
curl -i -A GPTBot https://example.com/          # 403
curl -i -A "Discordbot/2.0" https://example.com/ # normal response
```

Also open the site in a browser and press Ctrl+S, and check that your login flow, assets and staging site still work.

## Documentation

- [Framework integrations](docs/integrations.md): React, Next.js, Express, Cloudflare Workers
- [Configuration and security notes](docs/security.md): Cloudflare setup, caching, legal notes

## Limitations

- Anyone can fake a `User-Agent`. A scraper that pretends to be Chrome will get through.
- `robots.txt` is a request. Bots that don't respect it will ignore it.
- The browser script only intercepts a keyboard shortcut. It does nothing about View Source, devtools, the menu's Save As, screenshots, or `curl`. Users can also turn JavaScript off.
- Anything your server sends to the browser is public. Obscura doesn't hide it.

For real bot protection, use a WAF with behavioral detection and rate limiting (Cloudflare, for example). Obscura is not authentication or access control, and `excludedPaths` should never be used as either.

## Development

```sh
git clone https://github.com/hylostudio/Obscura.git
cd Obscura
npm test
npm run check
```

## License

MIT, made by HyloStudio.
