/**
 * Guarded locale preference persistence and document attribute updates.
 * Safe to import in the Node prerenderer (no window/document at import time).
 */
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  getLocaleDefinition,
  type LocaleCode,
  type TextDirection,
} from './locales';
import { isPublishedLocale } from './translations';

export function safeStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function readStoredLocale(storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): LocaleCode {
  try {
    const value = storage?.getItem(LOCALE_STORAGE_KEY);
    if (isPublishedLocale(value)) return value;
  } catch {
    // Storage may be blocked; fall back to the default language.
  }
  return DEFAULT_LOCALE;
}

export function writeStoredLocale(
  locale: LocaleCode,
  storage: Pick<Storage, 'setItem'> | undefined = safeStorage(),
): boolean {
  if (!isPublishedLocale(locale)) return false;
  try {
    storage?.setItem(LOCALE_STORAGE_KEY, locale);
    return true;
  } catch {
    return false;
  }
}

export function documentLocaleAttributes(locale: LocaleCode): { lang: string; dir: TextDirection } {
  const definition = getLocaleDefinition(locale);
  return {
    lang: definition?.htmlLang ?? 'en',
    dir: definition?.dir ?? 'ltr',
  };
}

export function applyDocumentLocale(locale: LocaleCode, doc?: Pick<Document, 'documentElement'>): void {
  const target = doc ?? (typeof document === 'undefined' ? undefined : document);
  if (!target) return;
  const { lang, dir } = documentLocaleAttributes(locale);
  target.documentElement.lang = lang;
  target.documentElement.dir = dir;
}
