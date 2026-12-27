import { assetMimeMatches } from './lib/asset-mime.mjs';
/**
 * Static-production smoke test for the M2 prerendered build.
 *
 * Serves `dist/` with a simulator of the `vercel.json` redirect/rewrite rules
 * (see scripts/lib/vercel-static-server.mjs) and asserts that:
 *   - the four public pages ship real, crawlable HTML with unique metadata and
 *     exactly one absolute canonical each,
 *   - the private shell is a separate document with no marketing content,
 *   - unknown public, app and freight paths still return real 404s,
 *   - robots.txt and the generated sitemap are served correctly.
 *
 * Cache-header claims come from `vercel.json` and are marked as such; this
 * server always sends Vercel's native `public, max-age=0, must-revalidate`
 * policy for static files, so it cannot prove platform caching behaviour.
 */
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { headerValues, startStaticServer } from './lib/vercel-static-server.mjs';
import { APP_ROUTES, UNKNOWN_APP_ROUTES } from './lib/private-routes.mjs';

const websiteRoot = process.cwd();
const root = resolve(websiteRoot, 'dist');
const vercelConfig = JSON.parse(await readFile(join(websiteRoot, 'vercel.json'), 'utf8'));

const PUBLIC_PAGES = [
  { path: '/', file: 'index.html', title: 'Financial Reconciliation & Profit Leak Detection | Marginovia', heading: 'See what was paid, what is missing, and why.' },
  { path: '/industries', file: 'industries.html', title: 'Freight & E-commerce Reconciliation | Marginovia', heading: 'Built for your business' },
  { path: '/privacy', file: 'privacy.html', title: 'Privacy Policy | Marginovia', heading: 'Privacy Policy' },
  { path: '/terms', file: 'terms.html', title: 'Terms of Service | Marginovia', heading: 'Terms of Service' },
];

const results = [];

function check(name, condition, detail = '') {
  results.push({ name, passed: Boolean(condition), detail });
}

function canonicalIn(html) {
  return [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((match) => match[1]);
}

function titleIn(html) {
  return html.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/&amp;/g, '&').replace(/&quot;/g, '"') ?? '';
}

function descriptionIn(html) {
  return html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
}

function robotsIn(html) {
  return html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
}

function headingCount(html, level) {
  return (html.match(new RegExp(`<h${level}[\\s>]`, 'g')) ?? []).length;
}

const { server, base } = await startStaticServer({ root, config: vercelConfig });
const documents = new Map();

try {
  // ── Public documents ──────────────────────────────────────────────────────
  for (const page of PUBLIC_PAGES) {
    const response = await fetch(`${base}${page.path}`);
    const html = await response.text();
    documents.set(page.path, html);

    check(
      `GET ${page.path} returns prerendered HTML`,
      response.status === 200 && response.headers.get('content-type')?.includes('text/html'),
      `${response.status} ${response.headers.get('content-type')}`
    );
    check(
      `GET ${page.path} contains real body content without JavaScript`,
      html.includes(page.heading) && headingCount(html, 1) === 1,
      `h1 count ${headingCount(html, 1)}`
    );
    check(`GET ${page.path} has the approved title`, titleIn(html) === page.title, titleIn(html));
    check(
      `GET ${page.path} has exactly one absolute canonical`,
      canonicalIn(html).length === 1 && canonicalIn(html)[0] === `https://marginovia.com${page.path}`,
      canonicalIn(html).join(', ')
    );
    check(
      `GET ${page.path} is indexable and has no meta keywords`,
      robotsIn(html) === 'index, follow' && !/name="keywords"/.test(html),
      robotsIn(html)
    );
    check(
      `GET ${page.path} declares the private shell as a separate document`,
      !html.includes('data-prerendered="true"></div>') && html.includes('<div id="root" data-prerendered="true">')
    );
    check(
      `GET ${page.path} links crawlable icons instead of a data URI`,
      ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png'].every((icon) => html.includes(`href="${icon}"`)) &&
        !/rel="icon"[^>]*href="data:/.test(html)
    );
    check(
      `GET ${page.path} ships the complete social card`,
      [
        'og:title',
        'og:description',
        'og:type',
        'og:site_name',
        'og:url',
        'og:image',
        'og:image:alt',
        'og:image:width',
        'og:image:height',
      ].every((key) => html.includes(`property="${key}"`)) &&
        html.includes('<meta name="twitter:card" content="summary_large_image" />') &&
        html.includes('<meta name="twitter:image"')
    );
    check(
      `GET ${page.path} leaks no credentials or customer records`,
      !/(VITE_CLERK|CLERK_SECRET|DATABASE_URL|sk_live|sk_test|pk_live|service_role|Bearer\s|postgres:\/\/|analysisId|sellerId)/i.test(
        html
      )
    );
  }

  check(
    'Public titles and descriptions are unique',
    new Set(PUBLIC_PAGES.map((page) => titleIn(documents.get(page.path)))).size === PUBLIC_PAGES.length &&
      new Set(PUBLIC_PAGES.map((page) => descriptionIn(documents.get(page.path)))).size === PUBLIC_PAGES.length
  );

  check(
    'Homepage links to every other public page so crawlers can reach them',
    ['/industries', '/privacy', '/terms'].every((path) => documents.get('/').includes(`href="${path}"`))
  );

  check(
    'Social metadata uses absolute URLs and the large card',
    ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'og:type', 'og:site_name'].every(
      (key) => documents.get('/').includes(`property="${key}"`)
    ) &&
      documents.get('/').includes('<meta name="twitter:card" content="summary_large_image" />') &&
      documents.get('/').includes('content="https://marginovia.com/og-image.png"')
  );

  // ── Assets and social image ───────────────────────────────────────────────
  const references = [
    ...new Set(
      [...documents.get('/').matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(
        (match) => match[1]
      )
    ),
  ];
  check('Prerendered HTML references fingerprinted JS and CSS', references.length >= 2, references.join(', '));
  for (const reference of references) {
    const response = await fetch(`${base}${reference}`);
    const type = response.headers.get('content-type') ?? '';
    const expected = assetMimeMatches(reference, type);
    check(`HT-24 ${reference} returns 200 with the right MIME type`, response.status === 200 && expected, type);
  }

  for (const asset of ['/og-image.png', '/favicon.ico', '/favicon.svg', '/apple-touch-icon.png']) {
    const response = await fetch(`${base}${asset}`);
    check(`Social/icon asset ${asset} is available`, response.status === 200, String(response.status));
  }

  // ── Private shell ─────────────────────────────────────────────────────────
  const appHtml = await (await fetch(`${base}/app`)).text();
  check(
    'GET /app returns the private shell with no marketing content',
    appHtml.includes('<div id="root"></div>') &&
      !appHtml.includes('data-prerendered') &&
      !appHtml.includes(PUBLIC_PAGES[0].heading),
    `${appHtml.length} bytes`
  );
  check('GET /app is noindex', robotsIn(appHtml) === 'noindex, nofollow', robotsIn(appHtml));
  check(
    'GET /app exposes no canonical or social metadata',
    canonicalIn(appHtml).length === 0 && !/og:/.test(appHtml) && !/twitter:/.test(appHtml)
  );
  check(
    'Private shell leaks no credentials or financial sample data',
    !/VITE_CLERK|publishableKey|sk_live|service_role|PKR|Sample reconciliation/i.test(appHtml)
  );

  const shellAlias = await fetch(`${base}/app.html`);
  check('/app.html is reachable but noindex by configuration', shellAlias.status === 200 &&
    headerValues(vercelConfig, '/app.html', 'X-Robots-Tag').includes('noindex'));

  for (const route of APP_ROUTES) {
    const response = await fetch(`${base}${route}`);
    const html = await response.text();
    check(
      `GET ${route} serves the private shell`,
      response.status === 200 && html.includes('<div id="root"></div>') && !html.includes(PUBLIC_PAGES[0].heading),
      String(response.status)
    );
  }

  // ── Real 404s ─────────────────────────────────────────────────────────────
  for (const path of ['/this-page-does-not-exist-xyz', ...UNKNOWN_APP_ROUTES]) {
    const response = await fetch(`${base}${path}`);
    check(`GET ${path} returns a real 404`, response.status === 404, String(response.status));
  }

  // ── Redirects and normalisation ───────────────────────────────────────────
  const indexRedirect = await fetch(`${base}/index.html`, { redirect: 'manual' });
  check(
    'GET /index.html redirects permanently to /',
    indexRedirect.status === 308 && indexRedirect.headers.get('location') === '/',
    `${indexRedirect.status} ${indexRedirect.headers.get('location')}`
  );

  const trailingSlash = await fetch(`${base}/industries/`, { redirect: 'manual' });
  check(
    'GET /industries/ normalises to /industries',
    trailingSlash.status === 308 && trailingSlash.headers.get('location') === '/industries',
    `${trailingSlash.status} ${trailingSlash.headers.get('location')}`
  );

  const queryHome = await fetch(`${base}/?utm_source=newsletter`);
  const queryHtml = await queryHome.text();
  check(
    'Tracking parameters do not change the canonical',
    queryHome.status === 200 && canonicalIn(queryHtml)[0] === 'https://marginovia.com/'
  );

  const queryIndustries = await fetch(`${base}/industries?utm_source=newsletter`);
  check(
    'Tracking parameters preserve the industries canonical',
    queryIndustries.status === 200 &&
      canonicalIn(await queryIndustries.text())[0] === 'https://marginovia.com/industries'
  );

  // ── Alias documents ───────────────────────────────────────────────────────
  for (const page of PUBLIC_PAGES.filter((entry) => entry.path !== '/')) {
    const alias = await fetch(`${base}/${page.file}`);
    check(
      `Alias /${page.file} is served but not indexable`,
      alias.status === 200 &&
        headerValues(vercelConfig, `/${page.file}`, 'X-Robots-Tag').includes('noindex'),
      String(alias.status)
    );
  }

  // ── robots.txt and sitemap ────────────────────────────────────────────────
  const robots = await fetch(`${base}/robots.txt`);
  const robotsBody = await robots.text();
  check(
    'GET /robots.txt is plain text and matches the M1 content',
    robots.status === 200 &&
      robots.headers.get('content-type')?.includes('text/plain') &&
      robotsBody.trimEnd().split(/\r?\n/).join('\n') ===
        'User-agent: *\nAllow: /\nSitemap: https://marginovia.com/sitemap.xml'
  );
  check('robots.txt does not disallow /app', !/disallow/i.test(robotsBody));

  const sitemap = await fetch(`${base}/sitemap.xml`);
  const sitemapBody = await sitemap.text();
  const sitemapType = sitemap.headers.get('content-type') ?? '';
  const locations = [...sitemapBody.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  check(
    'GET /sitemap.xml is XML and lists exactly the twelve canonical pages',
    sitemap.status === 200 &&
      (sitemapType.includes('application/xml') || sitemapType.includes('text/xml')) &&
      locations.join('\n') === ['','/ur','/urr'].flatMap(prefix => PUBLIC_PAGES.map(page => 'https://marginovia.com' + prefix + (prefix && page.path === '/' ? '' : page.path))).join('\n'),
    locations.join(', ')
  );
  check(
    'Sitemap omits lastmod, query strings and app paths',
    !/<lastmod>/i.test(sitemapBody) &&
      locations.every((location) => !/\?/i.test(location) && !/\/app(?:[/?#]|$)/i.test(location))
  );

  // ── Missing assets ────────────────────────────────────────────────────────
  for (const asset of ['/assets/does-not-exist.js', '/assets/index-AbCd1234.js']) {
    const response = await fetch(`${base}${asset}`);
    check(`Missing asset ${asset} returns 404`, response.status === 404, String(response.status));
    check(
      `vercel.json applies no long-lived cache to ${asset}`,
      !headerValues(vercelConfig, asset, 'Cache-Control').some(
        (value) => /immutable/i.test(value) || Number(value.match(/max-age=(\d+)/)?.[1] ?? 0) > 0
      )
    );
  }

  // ── Static configuration invariants ───────────────────────────────────────
  check(
    'vercel.json applies no long-lived or immutable cache anywhere',
    !(vercelConfig.headers ?? []).some((rule) =>
      (rule.headers ?? []).some((header) =>
        header.key.toLowerCase() === 'cache-control' &&
        (/immutable/i.test(header.value) || Number(header.value.match(/max-age=(\d+)/)?.[1] ?? 0) > 0)
      )
    )
  );
  check(
    'vercel.json does not add a pattern cache rule for /assets',
    !(vercelConfig.headers ?? []).some((rule) => rule.source.startsWith('/assets/'))
  );
  check(
    'Every app route has an explicit rewrite to the private shell',
    APP_ROUTES.every((route) =>
      (vercelConfig.rewrites ?? []).some((rule) => rule.source === route && rule.destination === '/app.html')
    )
  );
  check(
    'No rewrite sends public pages to the private shell',
    !(vercelConfig.rewrites ?? []).some(
      (rule) => PUBLIC_PAGES.some((page) => page.path === rule.source) && rule.destination === '/app.html'
    )
  );
  check(
    'Unknown app paths are not rewritten, so the platform can return 404',
    !(vercelConfig.rewrites ?? []).some(
      (rule) => rule.source === '/app/:path*' || rule.source === '/app/freight/:path*'
    )
  );

  const redirectLines = (await readFile(join(root, '_redirects'), 'utf8').catch(() => ''))
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  for (const location of locations) {
    const path = new URL(location).pathname;
    const file = path === '/' ? '/index.html' : path + '.html';
    check(path + ' maps to its own published HTML',
      vercelConfig.rewrites.some(rule => rule.source === path && rule.destination === file) &&
      (path === '/' || redirectLines.some(line => line.split(/\s+/).join(' ') === path+' '+file+' 200')) &&
      (await fetch(base + path,{redirect:'manual'})).status === 200);
  }
  const redirectSources = redirectLines.map((line) => line.split(/\s+/)[0]);
  check(
    'Registered app routes parity: vercel rewrites == _redirects == allowlist (no extras)',
    (() => {
      const rewriteApp = (vercelConfig.rewrites ?? []).filter((r) => r.destination === '/app.html').map((r) => r.source).sort();
      const redirectApp = redirectLines.filter((l) => l.split(/\s+/)[1] === '/app.html').map((l) => l.split(/\s+/)[0]).sort();
      const allow = [...APP_ROUTES].sort();
      return JSON.stringify(rewriteApp) === JSON.stringify(allow) && JSON.stringify(redirectApp) === JSON.stringify(allow);
    })(),
    'see vercel.json rewrites and public/_redirects app entries'
  );
  check(
    '_redirects fallback uses no wildcard or splat app routes',
    !redirectSources.some((source) => source.startsWith('/app') && (source.includes('*') || source.includes(':splat')))
  );
  check(
    '_redirects lists every app route and points at the private shell',
    redirectLines
      .filter((line) => line.startsWith('/app'))
      .every((line) => line.split(/\s+/)[1] === '/app.html') &&
      APP_ROUTES.filter((route) => route !== '/app').every((route) => redirectSources.includes(route))
  );
  check(
    '_redirects points public routes at their own documents',
    PUBLIC_PAGES.filter((page) => page.path !== '/').every((page) =>
      redirectLines.some((line) => {
        const [source, destination] = line.split(/\s+/);
        return source === page.path && destination === `/${page.file}`;
      })
    )
  );
} finally {
  server.close();
}

const failed = results.filter((result) => !result.passed);
for (const result of results) {
  const status = result.passed ? 'PASS' : 'FAIL';
  console.log(`${status}  ${result.name}${result.detail ? ` (${result.detail})` : ''}`);
}
console.log(`\n${results.length - failed.length}/${results.length} static SEO smoke checks passed.`);

if (failed.length > 0) process.exitCode = 1;
