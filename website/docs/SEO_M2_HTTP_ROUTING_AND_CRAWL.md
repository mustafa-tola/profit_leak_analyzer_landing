# M2 — HTTP routing and crawl contract

This document records the routing, header and crawl rules that the M2
prerender work must preserve. It carries the HT (HTTP/transport) and RT (route
table) identifiers from the M1 production acceptance audit so the same checks
can be re-run after the prerender change without renumbering.

- **Scope:** the four public pages (`/`, `/industries`, `/privacy`, `/terms`)
  and the private application shell.
- **Authoritative configuration:** `website/vercel.json`.
- **Executable simulation:** `website/scripts/lib/vercel-static-server.mjs`.
- **Where the checks live:** `npm run seo:smoke`, `npm run seo:browser`,
  `npx vitest run src/__tests__/seo.test.ts`.
- **Status meaning:**
  - **Executable** — asserted locally against the built output through the
    `vercel.json` simulator.
  - **Deployment-pending** — depends on Vercel applying the configuration at
    the edge; it cannot be proven by a local static server.
  - **Config-only** — asserted against `vercel.json` / documents directly.

## Route table (RT)

| ID | Request path | Serves | Enforced by |
| --- | --- | --- | --- |
| RT-01 | `/` | `dist/index.html` (prerendered homepage) | `vercel.json` rewrite, `seo:smoke` |
| RT-02 | `/industries` | `dist/industries.html` | `vercel.json` rewrite, `seo:smoke` |
| RT-03 | `/privacy` | `dist/privacy.html` | `vercel.json` rewrite, `seo:smoke` |
| RT-04 | `/terms` | `dist/terms.html` | `vercel.json` rewrite, `seo:smoke` |
| RT-05 | `/app` | `dist/app.html` (private shell) | `vercel.json` rewrite, `seo:smoke` |
| RT-06 | `/app/upload`, `/app/exceptions`, `/app/settlements`, `/app/reports`, `/app/history`, `/app/settings`, `/app/help` | `dist/app.html` | `vercel.json` rewrites, `seo:smoke`, `seo.test.ts` |
| RT-07 | `/app/freight`, `/app/freight/import`, `/app/freight/dashboard`, `/app/freight/jobs`, `/app/freight/findings` | `dist/app.html` | `vercel.json` rewrites, `seo:smoke`, `seo.test.ts` |
| RT-08 | Any other path (unknown public, `/app/*`, `/app/freight/*`, `/app/freightx`) | No rewrite → platform 404 document | `vercel.json` has no wildcard, `seo:smoke`, `seo.test.ts` |

No `:path*` rewrite exists for `/app` or `/app/freight`. Adding one would turn
every typo into a 200 and break RT-08.

## HTTP and transport contract (HT)

| ID | Check | Expected | Status |
| --- | --- | --- | --- |
| HT-01 | `GET /` | 200, `text/html`, prerendered content | Executable |
| HT-02 | `GET /industries` | 200, `text/html`, prerendered content | Executable |
| HT-03 | `GET /privacy` | 200, `text/html`, prerendered content | Executable |
| HT-04 | `GET /terms` | 200, `text/html`, prerendered content | Executable |
| HT-05 | Public documents without JavaScript | Real heading, body copy and links present in the HTML | Executable |
| HT-06 | Four public titles and descriptions | Unique, non-empty, approved text | Executable |
| HT-07 | Canonical tags | Exactly one absolute canonical per public page; query strings never change it | Executable |
| HT-08 | Robots meta on public pages | `index, follow`; no `meta keywords` | Executable |
| HT-09 | Open Graph / Twitter metadata | Absolute `og:url`, `og:image`, `twitter:image`; `summary_large_image` | Executable (asset availability) |
| HT-10 | Icons | `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png` return 200; no data-URI favicon | Executable |
| HT-11 | `GET /index.html` | 308 permanent redirect to `/` | Executable |
| HT-12 | Trailing slash | 308 to the slash-free path; query string preserved | Executable |
| HT-13 | `X-Robots-Tag` on app routes | `noindex` on `/app`, `/app/:path*` (matches every RT-05/06/07 path) | Config-only (platform applies) |
| HT-14 | `GET /app.html` | 200 private shell, `X-Robots-Tag: noindex` | Executable + config |
| HT-15 | Public `.html` aliases | 200 but `X-Robots-Tag: noindex`, so they cannot compete with canonicals | Executable + config |
| HT-16 | Canonical public pages | No `X-Robots-Tag: noindex` | Config-only |
| HT-17 | `GET /robots.txt` | 200 `text/plain`; allows crawling; points at `https://marginovia.com/sitemap.xml` | Executable |
| HT-18 | `GET /sitemap.xml` | 200 XML; exactly the four canonical URLs; no `lastmod`, query strings or app paths | Executable |
| HT-19 | Unknown public path | Real 404 with the branded error document | Executable |
| HT-20 | Unknown app/freight path | Real 404; never the private shell or homepage | Executable |
| HT-21 | Private shell document | Empty root, no canonical, no social tags, no marketing content | Executable |
| HT-22 | Static output hygiene | No credentials, tokens, customer identifiers or customer financial records in any generated document | Executable |
| HT-23 | Missing assets | 404, including hash-like filenames | Executable |
| HT-24 | Existing fingerprinted JS/CSS | 200 with `text/javascript` or `application/javascript` for JS and `text/css` for CSS. SEO smoke HT-24 checks each asset and rejects HTML. | Executable |
| HT-25 | Cache headers | No `immutable` and no long `max-age` anywhere; no `/assets/*` pattern rule | Config-only + executable config assertions |

**Deployment-pending:** Vercel's actual handling of `X-Robots-Tag`, the real
status lines for HT-11/12/19/20, MIME types served by the platform, and the
platform's native static-file cache policy. The local simulator reproduces the
routing table but is not the platform.

## Revised caching criteria

The M1.1 fix removed the `/assets/:file(<hash>)` immutable-cache rule because
it also applied to missing assets and made 404s cacheable for a year. M2 keeps
that decision:

1. **No `immutable` anywhere.** Fingerprinted assets may set `immutable` only
   if the rule is guaranteed to match existing files; a path-pattern rule
   cannot. This project therefore sets no custom asset cache rule at all.
2. **No long `max-age` on HTML.** `/`, `/industries`, `/privacy`, `/terms`,
   `/app.html` and the public `.html` aliases all send `Cache-Control:
   no-cache` so a deploy is visible immediately.
3. **Platform default for assets.** Vercel serves static files with
   `public, max-age=0, must-revalidate`; the content hash in the filename
   still provides cache busting.
4. **`_redirects` is a non-Vercel fallback.** Vercel reads `vercel.json`; the
   file is kept in sync for plain static hosts and is asserted by the smoke
   suite.

## Hydration behaviour

Every prerendered document hydrates in place: the client's first render matches
the server markup, then behaviour (theme, menu, form state) attaches.

- **Chart region.** The dashboard preview is still imported after hydration so
  Recharts stays out of the main bundle. The prerendered HTML shows the same
  skeleton that the pre-M2 client render showed, then the live dashboard
  replaces it, expanding the `#demo` section (about 900 px to 3.8 k px at
  1280 px wide). Everything above that section — header, hero, all marketing
  sections, the section's own top edge — keeps its exact position, and
  cumulative layout shift measures 0.0006. This is the pre-existing M1
  behaviour, not a prerender regression; only content below the demo section
  flows down, and only for the moment the chunk loads.
- **Pixel parity.** Screenshots at 1280 px of all four hydrated pages are
  pixel-identical to the M1 client-rendered baseline (0 differing pixels).

## Regenerating the evidence

```bash
cd website
npm run build        # client build + prerender + sitemap
npm run seo:smoke    # 93 static routing/crawl checks (see note)
npm run seo:browser  # headless Chrome hydration/navigation checks
npx vitest run src/__tests__/seo.test.ts
```

The smoke count is printed at the end of each run; use that number rather than
the one in this paragraph if a check is added. Browser checks are driven over
the DevTools protocol and fulfil requests from `dist/` because this build
machine blocks browser connections to loopback servers; the renderer, scripts
and hydration are real.
