/**
 * Translation approval gate.
 *
 * Only locales that are both marked `published` in the registry and have a
 * complete, approved catalog may be used. Any other locale resolves to the
 * approved English catalog; partial or unapproved translations can never reach
 * the UI, metadata or URL generation.
 */
import { enMessages, type Messages } from './enMessages';
import { assertProtectedTokensPreserved } from './glossary';
import { DEFAULT_LOCALE, LOCALES, isLocaleCode, type LocaleCode } from './locales';

/** Complete catalogs only. Adding a locale here is an explicit approval act. */
export const APPROVED_TRANSLATIONS: Readonly<Partial<Record<LocaleCode, Messages>>> = Object.freeze({
  [DEFAULT_LOCALE]: enMessages,
});

function collectPaths(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectPaths(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectPaths(entry, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function valueAtPath(root: unknown, path: string): unknown {
  return path
    .split(/[.[\]]/)
    .filter(Boolean)
    .reduce<unknown>(
      (node, key) => (node as Record<string | number, unknown> | undefined)?.[/^\d+$/.test(key) ? Number(key) : key],
      root,
    );
}

/** Reports structural gaps, empty entries or altered protected tokens against the English source. */
export function translationProblems(catalog: Messages): string[] {
  const problems: string[] = [];
  const expectedPaths = collectPaths(enMessages);
  const actualPaths = collectPaths(catalog);

  for (const path of expectedPaths) {
    if (!actualPaths.includes(path)) problems.push(`missing key ${path}`);
  }
  for (const path of actualPaths) {
    if (!expectedPaths.includes(path)) problems.push(`unexpected key ${path}`);
  }

  for (const path of expectedPaths) {
    const value = valueAtPath(catalog, path);
    if (typeof value !== 'string' || !value.trim()) {
      problems.push(`empty translation ${path}`);
      continue;
    }
    const source = valueAtPath(enMessages, path);
    if (typeof source === 'string') {
      try {
        assertProtectedTokensPreserved(source, value);
      } catch (error) {
        problems.push(`${path}: ${(error as Error).message}`);
      }
    }
  }

  return problems;
}

function leafText(catalog: Messages, paths: readonly string[]): string {
  return paths
    .map((path) => valueAtPath(catalog, path))
    .filter((value): value is string => typeof value === 'string')
    .join('\n');
}

/**
 * Throws if any catalog exists for a non-published locale, or if a published
 * locale has an incomplete catalog. Called on import so a bad approval fails
 * fast in builds and tests.
 */
export function assertTranslationGate(
  catalogs: Readonly<Partial<Record<LocaleCode, Messages>>> = APPROVED_TRANSLATIONS,
): void {
  const errors: string[] = [];
  const expectedPaths = collectPaths(enMessages);
  const sourceText = leafText(enMessages, expectedPaths);
  const published = new Set(LOCALES.filter((locale) => locale.status === 'published').map((locale) => locale.code));

  for (const [code, catalog] of Object.entries(catalogs)) {
    if (!isLocaleCode(code)) {
      errors.push(`unknown locale "${code}"`);
      continue;
    }
    if (!published.has(code)) {
      errors.push(`unapproved locale "${code}" has a translation catalog`);
    }
    if (catalog) {
      for (const problem of translationProblems(catalog)) errors.push(`${code}: ${problem}`);
      try {
        assertProtectedTokensPreserved(sourceText, leafText(catalog, expectedPaths));
      } catch (error) {
        errors.push(`${code}: ${(error as Error).message}`);
      }
    } else {
      errors.push(`published locale "${code}" has no catalog`);
    }
  }
  for (const code of published) {
    if (!catalogs[code]) errors.push(`published locale "${code}" has no approved catalog`);
  }

  if (errors.length > 0) {
    throw new Error(`Translation approval gate failed:\n- ${errors.join('\n- ')}`);
  }
}

export function publishedLocales(
  catalogs: Readonly<Partial<Record<LocaleCode, Messages>>> = APPROVED_TRANSLATIONS,
): LocaleCode[] {
  return LOCALES.filter((locale) => {
    if (locale.status !== 'published') return false;
    const catalog = catalogs[locale.code];
    return catalog !== undefined && translationProblems(catalog).length === 0;
  }).map((locale) => locale.code);
}

export function isPublishedLocale(code: unknown): code is LocaleCode {
  return typeof code === 'string' && publishedLocales().includes(code as LocaleCode);
}

export function getMessages(
  locale: unknown,
  catalogs: Readonly<Partial<Record<LocaleCode, Messages>>> = APPROVED_TRANSLATIONS,
): Messages {
  const allowed = publishedLocales(catalogs);
  if (typeof locale === 'string' && allowed.includes(locale as LocaleCode)) {
    const catalog = catalogs[locale as LocaleCode];
    if (catalog) return catalog;
  }
  return enMessages;
}

assertTranslationGate();
