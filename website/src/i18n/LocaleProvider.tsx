import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_LOCALE, directionFor, type LocaleCode } from './locales';
import { getMessages, isPublishedLocale, publishedLocales } from './translations';
import { applyDocumentLocale, readStoredLocale, writeStoredLocale } from './storage';
import { LocaleContext, type LocaleContextValue } from './localeContext';

/**
 * Shared locale state for browser and prerender. The initial value is the
 * default English locale on both sides, so prerendered markup and hydration
 * match; persisted preferences are applied in an effect after hydration.
 */
export function LocaleProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: LocaleCode;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale);

  const appliedLocale = useRef<LocaleCode | null>(null);

  // Applied only after hydration has established the stored locale, so a
  // pre-hydration RTL boot script is never reset to English on mount.
  useEffect(() => {
    if (appliedLocale.current !== null && appliedLocale.current !== locale) {
      appliedLocale.current = locale;
      applyDocumentLocale(locale);
    }
  }, [locale]);

  useEffect(() => {
    const stored = readStoredLocale();
    appliedLocale.current = stored;
    setLocaleState(stored);
    applyDocumentLocale(stored);
  }, []);

  const setLocale = useCallback((code: string) => {
    if (!isPublishedLocale(code)) return false;
    setLocaleState(code as LocaleCode);
    writeStoredLocale(code as LocaleCode);
    return true;
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: directionFor(locale),
      messages: getMessages(locale),
      availableLocales: publishedLocales(),
      setLocale,
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
