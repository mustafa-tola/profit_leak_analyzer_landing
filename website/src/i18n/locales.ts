/**
 * Shared locale registry for Marginovia.
 *
 * The approved English copy is the only published content today. Other
 * languages are registered with their script, direction and metadata settings
 * so the UI, SEO rules and translation gate can be prepared without publishing
 * unapproved translations.
 *
 * Rules: docs/localization-url-seo-rules.md
 */

export const LOCALE_STORAGE_KEY = 'marginovia.locale';
export const DEFAULT_LOCALE = 'en' as const;

export type LocaleCode = 'en' | 'ur' | 'urr' | 'sd' | 'pa' | 'ps' | 'br';
export type TextDirection = 'ltr' | 'rtl';
export type LocaleStatus = 'published' | 'registered';

export type LocaleDefinition = {
  /** Short registry key used in URLs and stored preferences. */
  code: LocaleCode;
  /** Human-readable English name shown in the language selector. */
  englishName: string;
  /** Name in the language itself, for future native-language selectors. */
  nativeName: string;
  /** BCP-47 language tag for `<html lang>` and `hreflang`. */
  htmlLang: string;
  /** CSS writing direction for `<html dir>`. */
  dir: TextDirection;
  /** Open Graph locale (`xx_YY`). */
  ogLocale: string;
  /** Script note for translators and RTL layout work. */
  script: string;
  status: LocaleStatus;
};

export const LOCALES: readonly LocaleDefinition[] = [
  {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    htmlLang: 'en',
    dir: 'ltr',
    ogLocale: 'en_US',
    script: 'Latin',
    status: 'published',
  },
  {
    code: 'ur',
    englishName: 'Urdu',
    nativeName: 'اردو',
    htmlLang: 'ur-PK',
    dir: 'rtl',
    ogLocale: 'ur_PK',
    script: 'Nastaliq (Arabic)',
    status: 'registered',
  },
  {
    // Roman Urdu: Latin-script Urdu (ur-Latn-PK, ltr). Its hreflang is distinct
    // from Urdu's ur-PK (rtl); og:locale stays ur_PK (no script subtag in OG).
    code: 'urr',
    englishName: 'Roman Urdu',
    nativeName: 'Roman Urdu',
    htmlLang: 'ur-Latn-PK',
    dir: 'ltr',
    ogLocale: 'ur_PK',
    script: 'Latin',
    status: 'registered',
  },
  {
    code: 'sd',
    englishName: 'Sindhi',
    nativeName: 'سنڌي',
    htmlLang: 'sd-PK',
    dir: 'rtl',
    ogLocale: 'sd_PK',
    script: 'Arabic',
    status: 'registered',
  },
  {
    // Punjabi: Pakistani Punjabi in Shahmukhi (Arabic) script, pa-PK / rtl.
    // Gurmukhi would need a separate script-specific locale, not a dir flip.
    code: 'pa',
    englishName: 'Punjabi',
    nativeName: 'پنجابی',
    htmlLang: 'pa-PK',
    dir: 'rtl',
    ogLocale: 'pa_PK',
    script: 'Shahmukhi (Arabic)',
    status: 'registered',
  },
  {
    code: 'ps',
    englishName: 'Pashto',
    nativeName: 'پښتو',
    htmlLang: 'ps-PK',
    dir: 'rtl',
    ogLocale: 'ps_PK',
    script: 'Arabic',
    status: 'registered',
  },
  {
    code: 'br',
    englishName: 'Balochi',
    nativeName: 'بلوچی',
    htmlLang: 'br-PK',
    dir: 'rtl',
    ogLocale: 'br_PK',
    script: 'Arabic',
    status: 'registered',
  },
];

export const LOCALE_CODES: readonly LocaleCode[] = LOCALES.map((locale) => locale.code);

export function getLocaleDefinition(code: string): LocaleDefinition | undefined {
  return LOCALES.find((locale) => locale.code === code);
}

export function isLocaleCode(code: unknown): code is LocaleCode {
  return typeof code === 'string' && LOCALE_CODES.includes(code as LocaleCode);
}

export function directionFor(code: LocaleCode): TextDirection {
  return getLocaleDefinition(code)?.dir ?? 'ltr';
}

export function htmlLangFor(code: LocaleCode): string {
  return getLocaleDefinition(code)?.htmlLang ?? DEFAULT_LOCALE;
}

export function ogLocaleFor(code: LocaleCode): string {
  return getLocaleDefinition(code)?.ogLocale ?? 'en_US';
}
