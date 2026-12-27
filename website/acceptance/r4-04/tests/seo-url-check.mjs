#!/usr/bin/env node
/**
 * HTTP assertions against production dist or a supplied Vercel preview.
 * Use production canonical origins even on previews. Vercel can add a preview-wide noindex header.
 */
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, PREVIEW, writeResult, withServer } from './lib/cdp.mjs';

const ORIGIN = 'https://marginovia.com';
const LOCALES = [
  { code: 'en', prefix: '', lang: 'en', dir: 'ltr', ogLocale: 'en_US', metaIndex: null },
  { code: 'ur', prefix: '/ur', lang: 'ur-PK', dir: 'rtl', ogLocale: 'ur_PK', metaIndex: 0 },
  { code: 'urr', prefix: '/urr', lang: 'ur-Latn-PK', dir: 'ltr', ogLocale: 'ur_PK', metaIndex: 1 },
];
const ROUTES = [
  { path: '/', heading: 'brand.heroHeading', enHeading: 'See what was paid, what is missing, and why.' },
  { path: '/industries', heading: 'industries.intro.title', enHeading: 'Built for your business' },
  { path: '/privacy', heading: 'legal.documents.privacy.title', enHeading: 'Privacy Policy' },
  { path: '/terms', heading: 'legal.documents.terms.title', enHeading: 'Terms of Service' },
];
const APP_PATHS = [
  '/app', '/app/upload', '/app/exceptions', '/app/settlements', '/app/reports',
  '/app/history', '/app/settings', '/app/help', '/app/freight',
  '/app/freight/import', '/app/freight/dashboard', '/app/freight/jobs', '/app/freight/findings',
];

const reviewMetadata = JSON.parse(await readFile(join(ROOT, 'review', 'metadata.json'), 'utf8'));
const drafts = {
  ur: JSON.parse(await readFile(join(ROOT, 'review', 'ur.json'), 'utf8')),
  urr: JSON.parse(await readFile(join(ROOT, 'review', 'urr.json'), 'utf8')),
};
const protectedTokens = (html) =>
  (html.match(/\bPKR\s+[\d,]+|\{[\w]+\}|(?:ORD|SHP|SAMPLE-[A-Z]+)-\d+/g) ?? []).sort();

function tag(html, pattern) {
  return html.match(pattern)?.[1] ?? null;
}

export async function runSeoUrlCheck() {
  const checks = [];
  const check = (name, pass, detail = '') => checks.push({ name, pass: Boolean(pass), detail });

  await withServer(async ({ base }) => {
    const get = async (pathname) => {
      const response = await fetch(`${base}${pathname}`, {redirect:"manual"});
      return { status: response.status, headers: response.headers, body: await response.text() };
    };
    const alternateTargets = [];
    const reachable = new Set();
    const englishBodies = {};
    for (const route of ROUTES) {
      englishBodies[route.path] = (await get(route.path)).body;
    }

    for (const locale of LOCALES) {
      for (const route of ROUTES) {
        const path = `${locale.prefix}${route.path === '/' ? '' : route.path}` || '/';
        const { status, headers, body } = await get(path);
        const label = `${locale.code} ${path}`;
        const canonical = `${ORIGIN}${path}`;
        const title = locale.metaIndex === null
          ? tag(body, /<title>([^<]*)<\/title>/)
          : reviewMetadata[`${route.path}.title`][locale.metaIndex];
        const description = locale.metaIndex === null
          ? tag(body, /<meta name="description" content="([^"]*)"/)
          : reviewMetadata[`${route.path}.description`][locale.metaIndex];
        const h1 = tag(body, /<h1[^>]*>([\s\S]*?)<\/h1>/)?.replace(/<[^>]*>/g, '') ?? '';
        const expectedH1 = locale.metaIndex === null ? route.enHeading : drafts[locale.code][route.heading];

        check(`${label} HTTP 200`, status === 200, `status=${status}`);
        if (status === 200) reachable.add(ORIGIN + path);
        const links = [...body.matchAll(/<a\s[^>]*?href="([^"]+)"/g)].map(m=>m[1]);
        check(`${label} links preserve locale except demo and app`, links.length > 0 &&
          links.every(href => !href.startsWith('/') || /^\/(demo|app)([/?#]|$)/.test(href) ||
            (locale.code === 'en' ? !/^\/ur[r]?([/#]|$)/.test(href) :
              href.split(/[?#]/)[0] === '/'+locale.code || href.startsWith('/'+locale.code+'/'))));
        check(`${label} <html lang/dir>`,
          body.includes(`<html lang="${locale.lang}" dir="${locale.dir}">`),
          `expected ${locale.lang}/${locale.dir}`);
        const canonicals = [...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
        check(`${label} single absolute canonical`,
          canonicals.length === 1 && canonicals[0] === canonical,
          JSON.stringify(canonicals));
        const alternates = Object.fromEntries(
          [...body.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
        );
        const expectedAlternates = {
          'x-default': `${ORIGIN}${route.path}`,
          en: `${ORIGIN}${route.path}`,
          'ur-PK': `${ORIGIN}/ur${route.path === '/' ? '' : route.path}`,
          'ur-Latn-PK': `${ORIGIN}/urr${route.path === '/' ? '' : route.path}`,
        };
        check(`${label} exact hreflang set`,
          JSON.stringify(alternates) === JSON.stringify(expectedAlternates),
          JSON.stringify(alternates));
        alternateTargets.push(...Object.values(alternates));
        check(`${label} og:url`, tag(body, /<meta property="og:url" content="([^"]*)"/) === canonical);
        check(`${label} og:locale`,
          tag(body, /<meta property="og:locale" content="([^"]*)"/) === locale.ogLocale);
        check(`${label} robots index, follow`,
          tag(body, /<meta name="robots" content="([^"]*)"/) === 'index, follow' &&
          (Boolean(PREVIEW) || !headers.get('x-robots-tag')?.toLowerCase().includes('noindex')));
        check(`${label} localized title`, title !== null && body.includes(`<title>${title}</title>`), title ?? '');
        check(`${label} localized description`,
          description !== null && body.includes(`<meta name="description" content="${description}" />`));
        check(`${label} localized og:title / og:description / og:image:alt`,
          locale.metaIndex === null ||
          (body.includes(`<meta property="og:title" content="${reviewMetadata[`${route.path}.title`][locale.metaIndex]}" />`) &&
           body.includes(`<meta property="og:description" content="${reviewMetadata[`${route.path}.description`][locale.metaIndex]}" />`) &&
           body.includes(`<meta property="og:image:alt" content="${reviewMetadata['image.alt'][locale.metaIndex]}" />`)));
        check(`${label} localized h1`, h1.includes(expectedH1), `h1="${h1.slice(0, 60)}"`);
        check(`${label} protected financial tokens unchanged`,
          JSON.stringify(protectedTokens(body)) === JSON.stringify(protectedTokens(englishBodies[route.path])));
      }
    }

    // Tracking parameters must not alter the canonical URL.
    for (const path of ['/?utm_source=email&fbclid=abc', '/ur?utm_campaign=x', '/urr/industries?gclid=y']) {
      const { body } = await get(path);
      const canonical = tag(body, /<link rel="canonical" href="([^"]+)"/);
      const clean = path.split('?')[0];
      check(`tracking params ${path} canonical`, canonical === `${ORIGIN}${clean}`, canonical ?? '');
    }

    // Sitemap and robots.txt.
    const sitemap = (await get('/sitemap.xml')).body;
    const expectedSitemapUrls = LOCALES.flatMap((locale) =>
      ROUTES.map((route) =>
        `${ORIGIN}${locale.prefix === '' ? route.path : `${locale.prefix}${route.path === '/' ? '' : route.path}`}`,
      ),
    );
    const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    check('sitemap has 12 URLs', sitemapUrls.length === 12, `got ${sitemapUrls.length}`);
    check('sitemap URL set matches locales x routes',
      JSON.stringify([...sitemapUrls].sort()) === JSON.stringify([...expectedSitemapUrls].sort()));
    check('All 48 alternate targets returned 200', alternateTargets.length===48 && alternateTargets.every(url=>reachable.has(url)));
    check('Every sitemap URL returned 200',sitemapUrls.every(url=>reachable.has(url)));
    const robots = (await get('/robots.txt')).body;
    check('robots.txt includes sitemap', robots.includes('Sitemap: https://marginovia.com/sitemap.xml'));

    // Unapproved locale prefixes and unknown paths.
    for (const path of ['/ur/demo','/urr/demo','/ur/app','/urr/app','/sd', '/sd/industries', '/pa', '/ps', '/br', '/br/privacy', '/en', '/en/industries', '/unknown', '/ur/unknown','/urr/unknown','/app/unknown','/app/freight/unknown']) {
      const { status, headers, body } = await get(path);
      check(`404 for ${path}`,
        status === 404 && (path.startsWith('/app/') ? headers.get('x-robots-tag')?.includes('noindex') : body.includes('name="robots" content="noindex')) && !body.includes('<link rel="canonical"'),
        `status=${status} x-robots-tag=${headers.get('x-robots-tag')}`);
    }

    // Noindex shells: /demo and all 13 /app paths.
    for (const path of ['/demo', ...APP_PATHS, '/demo.html', '/app.html']) {
      const { status, headers, body } = await get(path);
      check(`noindex shell ${path}`,
        status === 200 &&
        headers.get('x-robots-tag')?.includes('noindex') &&
        tag(body, /<meta name="robots" content="([^"]*)"/) === 'noindex, nofollow' &&
        !body.includes('<link rel="canonical"') &&
        !body.includes('rel="alternate" hreflang'),
        `status=${status} x-robots-tag=${headers.get('x-robots-tag')}`);
    }

    const index = await get('/index.html');
    check('index alias permanently redirects to root', index.status === 308 && new URL(index.headers.get('location'),base).pathname === '/');
    for (const path of ['/industries.html', '/ur.html', '/ur/industries.html', '/urr.html', '/urr/terms.html']) {
      const { status, headers } = await get(path);
      check(`alias ${path} 200 + noindex header`,
        status === 200 && headers.get('x-robots-tag')?.includes('noindex'),
        `status=${status}`);
    }
  });

  const passed = checks.filter((item) => item.pass).length;
  const failed = checks.filter((item) => !item.pass).length;
  await writeResult('seo-url.json', { origin:PREVIEW ?? 'local production simulator', passed, failed, checks });
  console.log(`seo-url-check: ${passed} passed, ${failed} failed`);
  if (failed) console.log(checks.filter((c) => !c.pass).map((c) => `- ${c.name}: ${c.detail}`).join('\n'));
  if (failed) process.exitCode = 1;
  return { passed, failed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await runSeoUrlCheck();
}
