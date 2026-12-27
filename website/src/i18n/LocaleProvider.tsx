import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LOCALE, directionFor, type LocaleCode } from './locales';
import { getMessages, isPublishedLocale, publishedLocales } from './translations';
import { localizedUrlFor } from './routing';
import { applyDocumentLocale, writeStoredLocale } from './storage';
import { LocaleContext, type LocaleContextValue } from './localeContext';

/** Public URLs determine the initial locale on both server and client. */
export function LocaleProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: LocaleCode;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale);

  useEffect(() => applyDocumentLocale(locale), [locale]);

  const setLocale = useCallback((code: string) => {
    if (!isPublishedLocale(code)) return false;
    const next = code;
    writeStoredLocale(next);
    const url = localizedUrlFor(next, window.location);
    if (url && url !== window.location.pathname + window.location.hash) {
      window.location.assign(url);
    } else {
      setLocaleState(next);
    }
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
