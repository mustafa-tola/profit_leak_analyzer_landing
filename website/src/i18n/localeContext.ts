import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, type LocaleCode, type TextDirection } from './locales';
import { enMessages, type Messages } from './enMessages';
import { publishedLocales } from './translations';

export type LocaleContextValue = {
  locale: LocaleCode;
  dir: TextDirection;
  messages: Messages;
  availableLocales: readonly LocaleCode[];
  /** Returns false for unapproved locales so no incomplete translation can be selected. */
  setLocale: (code: string) => boolean;
};

/** Safe English fallback for components rendered outside a provider in unit tests. */
export const DEFAULT_LOCALE_CONTEXT: LocaleContextValue = {
  locale: DEFAULT_LOCALE,
  dir: 'ltr',
  messages: enMessages,
  availableLocales: publishedLocales(),
  setLocale: () => false,
};

export const LocaleContext = createContext<LocaleContextValue>(DEFAULT_LOCALE_CONTEXT);

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
