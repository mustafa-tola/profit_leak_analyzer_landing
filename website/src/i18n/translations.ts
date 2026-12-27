/**
 * Translation approval gate.
 *
 * Only locales that are both marked `published` in the registry and have a
 * complete, approved catalog may be used. Any other locale resolves to the
 * approved English catalog; partial or unapproved translations can never reach
 * the UI, metadata or URL generation.
 */
import { enMessages, type Catalog } from './enMessages';
import { urMessages } from './catalog/ur';
import { urrMessages } from './catalog/urr';
import { assertProtectedTokensPreserved, protectedTokens } from './glossary';
import { DEFAULT_LOCALE, LOCALES, isLocaleCode, type LocaleCode } from './locales';

/** Complete catalogs only. Adding a locale here is an explicit approval act. */
export const APPROVED_TRANSLATIONS: Readonly<Partial<Record<LocaleCode, Catalog>>> = Object.freeze({
  [DEFAULT_LOCALE]: enMessages,
  ur: urMessages,
  urr: urrMessages,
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
    .reduce<unknown>((node, key) => {
      if (node === null || typeof node !== 'object') return undefined;
      const property = /^\d+$/.test(key) ? Number(key) : key;
      return Object.prototype.hasOwnProperty.call(node, property)
        ? (node as Record<string | number, unknown>)[property]
        : undefined;
    }, root);
}

const PLACEHOLDER_PATTERN = /\{[a-zA-Z0-9_]+\}/g;

/** Multiset of `{param}` tokens; order does not matter, count and name do. */
function interpolationPlaceholders(text: string): string[] {
  return text.match(PLACEHOLDER_PATTERN)?.sort() ?? [];
}

function assertPlaceholderParity(source: string, candidate: string): void {
  const expected = interpolationPlaceholders(source);
  const actual = interpolationPlaceholders(candidate);
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(
      `Interpolation placeholders changed: expected [${expected.join(', ')}], got [${actual.join(', ')}]`,
    );
  }
}

/** Computed once at catalog load so validation never rescans the English tree. */
const ENGLISH_PATHS: readonly string[] = collectPaths(enMessages);
const ENGLISH_PATH_SET: ReadonlySet<string> = new Set(ENGLISH_PATHS);
const ENGLISH_VALUES: ReadonlyMap<string, unknown> = new Map(
  ENGLISH_PATHS.map((path) => [path, valueAtPath(enMessages, path)]),
);

function protectedTokensForCatalog(catalog: Catalog, paths: readonly string[]): string[] {
  return paths
    .flatMap((path) => {
      const value = valueAtPath(catalog, path);
      return typeof value === 'string' ? protectedTokens(value) : [];
    })
    .sort();
}

function placeholdersForCatalog(catalog: Catalog, paths: readonly string[]): string[] {
  return paths
    .flatMap((path) => {
      const value = valueAtPath(catalog, path);
      return typeof value === 'string' ? interpolationPlaceholders(value) : [];
    })
    .sort();
}

const ENGLISH_PROTECTED_TOKENS: readonly string[] = protectedTokensForCatalog(enMessages, ENGLISH_PATHS);
const ENGLISH_PLACEHOLDERS: readonly string[] = placeholdersForCatalog(enMessages, ENGLISH_PATHS);

/** Reports structural gaps, empty entries, altered protected tokens or placeholder drift. */
export function translationProblems(catalog: Catalog): string[] {
  const problems: string[] = [];
  const actualPaths = collectPaths(catalog);
  const actualPathSet = new Set(actualPaths);

  for (const path of ENGLISH_PATHS) {
    if (!actualPathSet.has(path)) problems.push(`missing key ${path}`);
  }
  for (const path of actualPaths) {
    if (!ENGLISH_PATH_SET.has(path)) problems.push(`unexpected key ${path}`);
  }

  for (const path of ENGLISH_PATHS) {
    const value = valueAtPath(catalog, path);
    if (typeof value !== 'string' || !value.trim()) {
      problems.push(`empty translation ${path}`);
      continue;
    }
    const source = ENGLISH_VALUES.get(path);
    if (typeof source === 'string') {
      try {
        assertProtectedTokensPreserved(source, value);
      } catch (error) {
        problems.push(`${path}: ${(error as Error).message}`);
      }
      try {
        assertPlaceholderParity(source, value);
      } catch (error) {
        problems.push(`${path}: ${(error as Error).message}`);
      }
    }
  }

  return problems;
}

/**
 * Throws if any catalog exists for a non-published locale, or if a published
 * locale has an incomplete catalog. Called on import so a bad approval fails
 * fast in builds and tests.
 */
export function assertTranslationGate(
  catalogs: Readonly<Partial<Record<LocaleCode, Catalog>>> = APPROVED_TRANSLATIONS,
): void {
  const errors: string[] = [];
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
      // Aggregate per-path multisets: joining leaves with "\n" could mint a
      // synthetic protected token across the separator.
      const tokens = protectedTokensForCatalog(catalog, ENGLISH_PATHS);
      if (JSON.stringify(tokens) !== JSON.stringify(ENGLISH_PROTECTED_TOKENS)) {
        errors.push(
          `${code}: Protected financial tokens changed: expected [${ENGLISH_PROTECTED_TOKENS.join(', ')}], got [${tokens.join(', ')}]`,
        );
      }
      const placeholders = placeholdersForCatalog(catalog, ENGLISH_PATHS);
      if (JSON.stringify(placeholders) !== JSON.stringify(ENGLISH_PLACEHOLDERS)) {
        errors.push(
          `${code}: Interpolation placeholders changed: expected [${ENGLISH_PLACEHOLDERS.join(', ')}], got [${placeholders.join(', ')}]`,
        );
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
  catalogs: Readonly<Partial<Record<LocaleCode, Catalog>>> = APPROVED_TRANSLATIONS,
): LocaleCode[] {
  if (catalogs === APPROVED_TRANSLATIONS) return [...verifiedLocales];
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
  catalogs: Readonly<Partial<Record<LocaleCode, Catalog>>> = APPROVED_TRANSLATIONS,
): Catalog {
  const allowed = publishedLocales(catalogs);
  if (typeof locale === 'string' && allowed.includes(locale as LocaleCode)) {
    const catalog = catalogs[locale as LocaleCode];
    if (catalog) return catalog;
  }
  return enMessages;
}

// Validate the bundled release once. Injected catalogs still take the full validation path.
assertTranslationGate();
const verifiedLocales = LOCALES.filter(locale => locale.status === 'published' &&
  APPROVED_TRANSLATIONS[locale.code] !== undefined).map(locale => locale.code);
