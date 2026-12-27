/**
 * Single source of truth for every publicly indexable page.
 *
 * The build-time prerenderer, the client-side metadata updater, the sitemap
 * generator and the automated tests all read from this registry, so a page
 * cannot drift between what is generated on the server and what is shown
 * after client-side navigation.
 *
 * Only the four approved marketing and legal pages belong here. Authenticated
 * workspaces, the noindex sample report, API endpoints, preview deployments,
 * redirects and error pages must never be added.
 */

export const SITE_ORIGIN = 'https://marginovia.com';
export const SITE_NAME = 'Marginovia';

/** Absolute URL of the social sharing image served from `public/`. */
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_URL = `${SITE_ORIGIN}${OG_IMAGE_PATH}`;
export const OG_IMAGE_ALT =
  'Marginovia — financial reconciliation and profit-leak detection for B2B and B2C businesses';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export type PublicRoutePath = '/' | '/industries' | '/privacy' | '/terms';

export type PublicRoute = {
  /** Canonical pathname, always starting with a single slash and never ending in one (except root). */
  path: PublicRoutePath;
  /** Static HTML file emitted by the prerender step, relative to `dist/`. */
  outputFile: string;
  /** Page-specific document title. Must be unique across the registry. */
  title: string;
  /** Page-specific meta description. Must be truthful and unique. */
  description: string;
  /** Primary heading rendered by the page component; asserted against generated HTML. */
  heading: string;
};

/** The only paths that may ever appear in the public registry or the sitemap. */
export const APPROVED_PUBLIC_PATHS: readonly PublicRoutePath[] = [
  '/',
  '/industries',
  '/privacy',
  '/terms',
];

export const PUBLIC_ROUTES: readonly PublicRoute[] = [
  {
    path: '/',
    outputFile: 'index.html',
    title: 'Financial Reconciliation & Profit Leak Detection | Marginovia',
    description:
      'Detect profit leaks, reconcile payments and uncover financial discrepancies with Marginovia. Built for freight forwarders and e-commerce businesses.',
    heading: 'See what was paid, what is missing, and why.',
  },
  {
    path: '/industries',
    outputFile: 'industries.html',
    title: 'Freight & E-commerce Reconciliation | Marginovia',
    description:
      "Reconcile freight job finances, courier settlements and outstanding payments. Discover Marginovia's reconciliation solutions for your industry.",
    heading: 'Built for your business',
  },
  {
    path: '/privacy',
    outputFile: 'privacy.html',
    title: 'Privacy Policy | Marginovia',
    description:
      'How the Marginovia demonstration site handles information: account-scoped e-commerce uploads, a browser-only freight preview, and no analytics or advertising tracking.',
    heading: 'Privacy Policy',
  },
  {
    path: '/terms',
    outputFile: 'terms.html',
    title: 'Terms of Service | Marginovia',
    description:
      'The terms for using the Marginovia demonstration site, covering the demo request form, fictional sample findings, acceptable use and the limits of this prototype.',
    heading: 'Terms of Service',
  },
];

/** A single `<meta>` element: `name="..."` or `property="..."`. */
export type MetaTag = { attr: 'name' | 'property'; key: string; content: string };

export type LocaleAlternate = { hreflang: string; href: string };

export type DocumentMetadata = {
  title: string;
  robots: string;
  /** Absolute canonical URL. Present only for publicly indexable pages. */
  canonical?: string;
  /** Published locale alternates, including x-default. Never present on private/noindex pages. */
  alternates?: LocaleAlternate[];
  metas: MetaTag[];
};

/**
 * Every meta key this application may write or remove. Client-side navigation
 * uses it to delete the previous page's tags instead of leaving stale ones
 * behind (for example a canonical or `og:url` leaking onto a private page).
 */
export const MANAGED_META_KEYS: readonly string[] = [
  'description',
  'keywords',
  'author',
  'theme-color',
  'application-name',
  'og:site_name',
  'og:type',
  'og:locale',
  'og:title',
  'og:description',
  'og:url',
  'og:image',
  'og:image:alt',
  'og:image:width',
  'og:image:height',
  'twitter:card',
  'twitter:title',
  'twitter:description',
  'twitter:image',
  'twitter:image:alt',
];

const BASE_META: MetaTag[] = [
  { attr: 'name', key: 'theme-color', content: '#0B1F44' },
  { attr: 'name', key: 'application-name', content: SITE_NAME },
];

/** Metadata for the private application shell. Never canonical, never social. */
export const APP_METADATA: DocumentMetadata = {
  title: 'Marginovia workspace',
  robots: 'noindex, nofollow',
  metas: [...BASE_META],
};

/**
 * Metadata for the public sample report. It is a real client route but is
 * deliberately outside the indexable registry: no canonical and no social tags.
 */
export const DEMO_METADATA: DocumentMetadata = {
  title: 'Sample reconciliation report — Marginovia',
  robots: 'noindex, nofollow',
  metas: [
    ...BASE_META,
    {
      attr: 'name',
      key: 'description',
      content:
        'A synthetic e-commerce reconciliation report showing provisional findings, outstanding balances and sample source references.',
    },
  ],
};

/** Metadata for unknown paths, matching `public/404.html`. */
export const NOT_FOUND_METADATA: DocumentMetadata = {
  title: 'Page not found — Marginovia',
  robots: 'noindex, nofollow',
  metas: [...BASE_META],
};

export function canonicalFor(route: PublicRoute): string {
  return `${SITE_ORIGIN}${route.path}`;
}

export function getPublicRoute(pathname: string): PublicRoute | undefined {
  return PUBLIC_ROUTES.find((route) => route.path === pathname);
}

export function isAppPath(pathname: string): boolean {
  return pathname === '/app' || pathname.startsWith('/app/');
}

/** The sample report is public but never indexable or part of the sitemap. */
export function isDemoPath(pathname: string): boolean {
  return pathname === '/demo';
}

/**
 * Builds the complete, ordered metadata set for a public page. The prerenderer
 * serialises this into `<head>`; the client applies the same object after
 * navigation, so both render identical tags.
 */
export function buildPublicMetadata(route: PublicRoute): DocumentMetadata {
  const canonical = canonicalFor(route);

  return {
    title: route.title,
    robots: 'index, follow',
    canonical,
    metas: [
      ...BASE_META,
      { attr: 'name', key: 'description', content: route.description },
      { attr: 'property', key: 'og:site_name', content: SITE_NAME },
      { attr: 'property', key: 'og:type', content: 'website' },
      { attr: 'property', key: 'og:locale', content: 'en_US' },
      { attr: 'property', key: 'og:title', content: route.title },
      { attr: 'property', key: 'og:description', content: route.description },
      { attr: 'property', key: 'og:url', content: canonical },
      { attr: 'property', key: 'og:image', content: OG_IMAGE_URL },
      { attr: 'property', key: 'og:image:alt', content: OG_IMAGE_ALT },
      { attr: 'property', key: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
      { attr: 'property', key: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
      { attr: 'name', key: 'twitter:card', content: 'summary_large_image' },
      { attr: 'name', key: 'twitter:title', content: route.title },
      { attr: 'name', key: 'twitter:description', content: route.description },
      { attr: 'name', key: 'twitter:image', content: OG_IMAGE_URL },
      { attr: 'name', key: 'twitter:image:alt', content: OG_IMAGE_ALT },
    ],
  };
}

const PATH_PATTERN = /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/;
const OUTPUT_FILE_PATTERN = /^[a-z0-9-]+\.html$/;

/**
 * Throws with every problem found instead of silently shipping a broken
 * sitemap, duplicate canonical or invalid HTML entry point.
 */
export function assertValidPublicRoutes(routes: readonly PublicRoute[] = PUBLIC_ROUTES): void {
  const errors: string[] = [];

  if (routes.length !== APPROVED_PUBLIC_PATHS.length) {
    errors.push(
      `expected exactly ${APPROVED_PUBLIC_PATHS.length} public routes, received ${routes.length}`,
    );
  }

  for (const approved of APPROVED_PUBLIC_PATHS) {
    if (!routes.some((route) => route.path === approved)) {
      errors.push(`missing approved public route ${approved}`);
    }
  }

  const seen = {
    path: new Map<string, number>(),
    outputFile: new Map<string, number>(),
    canonical: new Map<string, number>(),
    title: new Map<string, number>(),
    description: new Map<string, number>(),
  };

  const record = (kind: keyof typeof seen, value: string, path: string) => {
    if (!value) {
      errors.push(`${path}: empty ${kind}`);
      return;
    }
    if (seen[kind].has(value)) {
      errors.push(`${path}: duplicate ${kind} "${value}" also used by ${seen[kind].get(value)} route(s)`);
    }
    seen[kind].set(value, (seen[kind].get(value) ?? 0) + 1);
  };

  for (const route of routes) {
    if (!PATH_PATTERN.test(route.path)) {
      errors.push(`${route.path}: path must be a lowercase absolute path without query, hash or trailing slash`);
    }
    if (isAppPath(route.path)) {
      errors.push(`${route.path}: authenticated workspace routes must never be prerendered`);
    }
    if (!OUTPUT_FILE_PATTERN.test(route.outputFile)) {
      errors.push(`${route.path}: outputFile must be a flat lowercase .html filename`);
    }
    if (route.outputFile === 'app.html') {
      errors.push(`${route.path}: outputFile "app.html" is reserved for the private application shell`);
    }
    if (!route.title.trim()) errors.push(`${route.path}: title is required`);
    if (!route.description.trim()) errors.push(`${route.path}: description is required`);
    if (!route.heading.trim()) errors.push(`${route.path}: heading is required`);
    if (/[?#]/.test(route.path)) errors.push(`${route.path}: path must not contain query or hash`);

    record('path', route.path, route.path);
    record('outputFile', route.outputFile, route.path);
    record('canonical', canonicalFor(route), route.path);
    record('title', route.title, route.path);
    record('description', route.description, route.path);
  }

  if (errors.length > 0) {
    throw new Error(`Invalid public route registry:\n- ${errors.join('\n- ')}`);
  }
}

// Fail fast at import time: every build and test that touches the registry
// should stop on a conflicting canonical or duplicate route.
assertValidPublicRoutes();


