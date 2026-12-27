/**
 * Local-only acceptance Vite configuration.
 *
 * Builds a production-equivalent minified client bundle from the real app with
 * in-memory, assertion-guarded source transforms — no production file is ever
 * written to disk. `localAcceptancePlugin()` is exported so the SSR prerender
 * bundle receives the exact same transforms.
 *
 * Scope is strictly `en`, `ur` and `urr`; `sd`, `pa`, `ps` and `br` stay
 * registered/unpublished, and production `dist/` is untouched.
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

function replaceOnce(source, anchor, replacement, label) {
  const first = source.indexOf(anchor);
  if (first === -1) {
    throw new Error(`R4-04 transform failed: missing anchor in ${label}:\n${anchor}`);
  }
  if (source.indexOf(anchor, first + anchor.length) !== -1) {
    throw new Error(`R4-04 transform failed: ambiguous anchor in ${label}:\n${anchor}`);
  }
  return source.slice(0, first) + replacement + source.slice(first + anchor.length);
}

function transformLocales(source) {
  let code = source;
  for (const locale of ['ur', 'urr']) {
    const pattern = new RegExp(`(code: '${locale}'[\\s\\S]*?status: )'registered'`);
    if (!pattern.test(code)) {
      throw new Error(`R4-04 transform failed: could not find registered block for "${locale}" in locales.ts`);
    }
    code = code.replace(pattern, "$1'published'");
  }
  const registered = (code.match(/status: 'registered'/g) ?? []).length;
  const published = (code.match(/status: 'published'/g) ?? []).length;
  if (registered !== 4 || published !== 3) {
    throw new Error(
      `R4-04 transform failed: expected 3 published (en, ur, urr) and 4 registered locales, got ${published}/${registered}`,
    );
  }
  for (const codeName of ['sd', 'pa', 'ps', 'br']) {
    const block = new RegExp(`code: '${codeName}'[\\s\\S]*?status: 'registered'`);
    if (!block.test(code)) {
      throw new Error(`R4-04 transform failed: unapproved locale "${codeName}" must stay registered`);
    }
  }
  return code;
}

function transformTranslations(source) {
  const anchor = `export const APPROVED_TRANSLATIONS: Readonly<Partial<Record<LocaleCode, Catalog>>> = Object.freeze({
  [DEFAULT_LOCALE]: enMessages,
});`;
  const replacement = `import { localCatalogs } from '../../acceptance/r4-04/local/catalogs';

export const APPROVED_TRANSLATIONS: Readonly<Partial<Record<LocaleCode, Catalog>>> = Object.freeze({
  [DEFAULT_LOCALE]: enMessages,
  ...localCatalogs,
});`;
  let code = replaceOnce(source, anchor, replacement, 'src/i18n/translations.ts');
  if (!code.includes('assertTranslationGate();')) {
    throw new Error('R4-04 transform failed: assertTranslationGate() anchor missing in translations.ts');
  }
  return code;
}

function transformApp(source) {
  let code = replaceOnce(
    source,
    `import { MotionConfig } from 'framer-motion';`,
    `import { MotionConfig } from 'framer-motion';
import type { LocaleCode } from './i18n/locales';
import { localeFromPathname, localeBasePath } from '../acceptance/r4-04/local/routing';`,
    'src/App.tsx',
  );
  code = replaceOnce(
    code,
    `  const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme);`,
    `  const initialLocale = localeFromPathname();
  const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme);`,
    'src/App.tsx',
  );
  code = replaceOnce(code, `<BrowserRouter>`, `<BrowserRouter basename={localeBasePath()}>`, 'src/App.tsx');
  code = replaceOnce(
    code,
    `<AppShell theme={theme} setTheme={setTheme} isDark={isDark} />`,
    `<AppShell theme={theme} setTheme={setTheme} isDark={isDark} initialLocale={initialLocale} />`,
    'src/App.tsx',
  );
  code = replaceOnce(
    code,
    `export type AppShellProps = {
  theme: 'light' | 'dark';`,
    `export type AppShellProps = {
  initialLocale?: LocaleCode;
  theme: 'light' | 'dark';`,
    'src/App.tsx',
  );
  code = replaceOnce(code, `<LocaleProvider>`, `<LocaleProvider initialLocale={props.initialLocale}>`, 'src/App.tsx');
  return code;
}

function transformLocaleProvider(source) {
  let code = replaceOnce(
    source,
    `import { applyDocumentLocale, readStoredLocale, writeStoredLocale } from './storage';`,
    `import { applyDocumentLocale, writeStoredLocale } from './storage';
import { localeFromPathname, localizedUrlFor } from '../../acceptance/r4-04/local/routing';`,
    'src/i18n/LocaleProvider.tsx',
  );
  code = replaceOnce(
    code,
    `  useEffect(() => {
    const stored = readStoredLocale();
    appliedLocale.current = stored;
    setLocaleState(stored);
    applyDocumentLocale(stored);
  }, []);`,
    `  useEffect(() => {
    const urlLocale = localeFromPathname();
    appliedLocale.current = urlLocale;
    setLocaleState(urlLocale);
    applyDocumentLocale(urlLocale);
  }, []);`,
    'src/i18n/LocaleProvider.tsx',
  );
  code = replaceOnce(
    code,
    `    writeStoredLocale(code as LocaleCode);
    return true;`,
    `    writeStoredLocale(code as LocaleCode);
    window.location.assign(localizedUrlFor(code));
    return true;`,
    'src/i18n/LocaleProvider.tsx',
  );
  if (!code.includes('if (appliedLocale.current !== null && appliedLocale.current !== locale)')) {
    throw new Error('R4-04 transform failed: pre-hydration boot guard missing in LocaleProvider.tsx');
  }
  return code;
}

function transformDocumentMetadata(source) {
  let code = replaceOnce(
    source,
    `import { buildLocaleMetadata } from '../i18n/localeUrlRules';`,
    `import { localeFromPathname, localizedMetadata, localizedFallbackMetadata } from '../../acceptance/r4-04/local/routing';`,
    'src/components/DocumentMetadata.tsx',
  );
  code = replaceOnce(
    code,
    `  useEffect(() => {
    const route = getPublicRoute(pathname);
    const metadata = route
      ? buildLocaleMetadata(route)
      : isAppPath(pathname)
        ? APP_METADATA
        : isDemoPath(pathname)
          ? DEMO_METADATA
          : NOT_FOUND_METADATA;
    applyDocumentMetadata(metadata);
  }, [pathname]);`,
    `  useEffect(() => {
    const locale = localeFromPathname();
    const route = getPublicRoute(pathname);
    const metadata = route
      ? localizedMetadata(route, locale)
      : localizedFallbackMetadata(
          isAppPath(pathname) ? 'app' : isDemoPath(pathname) ? 'demo' : '404',
          locale,
        );
    applyDocumentMetadata(metadata);
  }, [pathname]);`,
    'src/components/DocumentMetadata.tsx',
  );
  return code;
}

const RTL_TYPOGRAPHY = `
/* Keep the accessible home link and mark, with room for the CTA and menu. */
@media (max-width:389px) {
  header > div:first-child > a:first-child span { display:none }
  header > div:first-child, header .ms-auto { gap:6px }
}
html[dir=rtl] .font-sans { font-family:"Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif }
html[dir=rtl] :is(h1,h2,h3,h4,p,a,button,label,li,td,th,summary,span,small) { letter-spacing:normal; line-height:1.65 }
html[dir=rtl] :is(.text-xs,.text-sm) { font-size:1rem }
html[dir=rtl] :is(h1,h2,h3,h4) { line-height:1.45 }
html[dir=rtl] .marketing-home, html[dir=rtl] .marketing-home :is(h1,h2,h3,h4,.font-sans,.font-display) {
  font-family:"Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif;
}
#faqs button span { min-width:0; padding-inline:3px; overflow-wrap:anywhere }
#faqs button { padding-inline:6px }
.marketing-home .line-clamp-2 { display:block; overflow:visible; -webkit-line-clamp:unset }
#sample-summary :is(dd,span.tabular-nums) { direction:ltr; unicode-bidi:isolate }
html[dir=rtl] :is([class*="text-[11px]"],[class*="text-[12px]"],[class*="text-[13px]"],[class*="text-[14px]"]) { font-size:16px }

:is([class*="text-[11px]"],[class*="text-[10px]"]) { font-size:12px }
span.tabular-nums.font-display { direction:ltr; unicode-bidi:isolate }
/* R4-04 local-only RTL typography (no external font downloads). */
html[dir='rtl'] body, html[dir='rtl'] :is(h1,h2,h3,h4,h5,h6) {
  font-family: "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif;
  letter-spacing: normal;
}
html[dir='rtl'] bdi, html[dir='rtl'] .money, html[dir='rtl'] [data-locale-token='financial'] {
  font-family: ui-sans-serif, system-ui, "Segoe UI", sans-serif;
}
`;

function transformIndexCss(source) {
  if (source.includes('html[dir=\'rtl\'] :is(h1,h2,h3,h4,h5,h6)')) {
    throw new Error('R4-04 transform failed: RTL typography rules already present in src/index.css');
  }
  return source + RTL_TYPOGRAPHY;
}

/** In-memory production-source transforms with explicit anchor assertions. */
export function localAcceptancePlugin() {
  return {
    name: 'r4-04-local-acceptance',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      const source = code.replace(/\r\n/g, '\n');
      if (/\/src\/(components|pages)\/[^/]+\.tsx$/.test(path) && source.includes("import { Link } from 'react-router-dom';"))
        return source.replace("import { Link } from 'react-router-dom';", "import { Link } from '../../acceptance/r4-04/local/Link';");
      if (path.endsWith('/components/Pricing.tsx'))
        return replaceOnce(source, '{pricingNote}', "{t('pricing.note')}", path)
          .replace('href="/#request-demo"', 'href="#request-demo"');
      if (path.endsWith('/components/SampleFindingsTable.tsx'))
          return source.replace('map((row)', 'map((row,index)')
            .replace('{row.rule}', "{t('workspace.dashboard.rules.'+['sd02','pv07','ch03','ch05'][index]+'.name')}")
            .replace('{row.reference}</span>', '<bdi dir="ltr">{row.reference}</bdi></span>')
            .replace('{row.amount}', '<bdi dir="ltr">{row.amount}</bdi>');
      if (path.endsWith('/src/i18n/locales.ts')) return { code: transformLocales(source), map: null };
      if (path.endsWith('/src/i18n/translations.ts')) return { code: transformTranslations(source), map: null };
      if (path.endsWith('/src/App.tsx')) return { code: transformApp(source), map: null };
      if (path.endsWith('/src/i18n/LocaleProvider.tsx')) return { code: transformLocaleProvider(source), map: null };
      if (path.endsWith('/src/components/DocumentMetadata.tsx')) return { code: transformDocumentMetadata(source), map: null };
      if (path.endsWith('/src/index.css')) return { code: transformIndexCss(source), map: null };
      return null;
    },
  };
}

export default defineConfig({
  root: websiteRoot,
  base: '/',
  plugins: [react(), localAcceptancePlugin()],
  build: {
    outDir: 'artifacts/r4-04/local-dist',
    emptyOutDir: true,
    manifest: true,
  },
});
