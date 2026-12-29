import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_CODES,
  LOCALE_STORAGE_KEY,
  directionFor,
  getLocaleDefinition,
  htmlLangFor,
  isLocaleCode,
  ogLocaleFor,
} from '../locales';
import { enMessages, type Catalog } from '../enMessages';
import { urMessages } from '../catalog/ur';
import { urrMessages } from '../catalog/urr';
import {
  APPROVED_TRANSLATIONS,
  assertTranslationGate,
  getMessages,
  isPublishedLocale,
  publishedLocales,
  translationProblems,
} from '../translations';
import { FINANCIAL_GLOSSARY, assertProtectedTokensPreserved, protectedTokens } from '../glossary';
import { brand } from '../../data/brand';
import { steps } from '../../data/steps';

describe('locale registry', () => {
  it('registers all seven Pakistani languages with unique codes and BCP-47 tags', () => {
    expect(LOCALE_CODES).toEqual(['en', 'ur', 'urr', 'sd', 'pa', 'ps', 'br']);
    expect(new Set(LOCALES.map((locale) => locale.htmlLang)).size).toBe(LOCALES.length);
    expect(new Set(LOCALES.map((locale) => locale.ogLocale)).size).toBe(6);
    expect(LOCALES.filter((locale) => locale.status === 'published').map((locale) => locale.code)).toEqual(['en', 'ur', 'urr']);
    expect(LOCALE_STORAGE_KEY).toBe('marginovia.locale');
  });

  it('sets the correct writing direction for each script', () => {
    expect(directionFor('en')).toBe('ltr');
    expect(directionFor('urr')).toBe('ltr');
    for (const code of ['ur', 'sd', 'pa', 'ps', 'br'] as const) {
      expect(directionFor(code)).toBe('rtl');
    }
    expect(htmlLangFor('urr')).toBe('ur-Latn-PK');
    expect(getLocaleDefinition('ur')?.nativeName).toBe('اردو');
    expect(ogLocaleFor('en')).toBe('en_US');
    expect(isLocaleCode('ur')).toBe(true);
    expect(isLocaleCode('xx')).toBe(false);
  });
});

describe('English source of truth and approval gate', () => {
  it('sources the shared English catalog from the approved content modules', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(enMessages.brand.heroHeading).toBe(brand.hero.heading);
    expect(enMessages.qualifications.invitationOnly).toBe('New accounts are by invitation.');
    expect(enMessages.qualifications.volumeAndAccess).toBe('We confirm volume and access before setting up your account.');
    expect(enMessages.howItWorks.steps[0].title).toBe(steps[0].title);
    expect(translationProblems(enMessages)).toEqual([]);
  });

  it('publishes English, Urdu and Roman Urdu and falls back to English for unregistered locales', () => {
    expect(publishedLocales()).toEqual(['en', 'ur', 'urr']);
    expect(Object.keys(APPROVED_TRANSLATIONS)).toEqual(['en', 'ur', 'urr']);
    expect(isPublishedLocale('en')).toBe(true);
    expect(isPublishedLocale('ur')).toBe(true);
    expect(isPublishedLocale('urr')).toBe(true);
    for (const code of ['sd', 'pa', 'ps', 'br'] as const) {
      expect(isPublishedLocale(code)).toBe(false);
      expect(getMessages(code)).toBe(enMessages);
    }
    expect(getMessages('en')).toBe(enMessages);
    expect(getMessages('ur')).toBe(urMessages);
    expect(getMessages('urr')).toBe(urrMessages);
    expect(getMessages('xx')).toBe(enMessages);
  });

  it('rejects unapproved or incomplete translation catalogs without weakening the gate', () => {
    // sd is still registered/unpublished - must not have a catalog in the gate
    expect(() => assertTranslationGate({ en: enMessages, sd: enMessages })).toThrow(/unapproved locale "sd"/);
    // urr is published but missing from the gate input
    expect(() => assertTranslationGate({ en: enMessages, ur: urMessages })).toThrow(/published locale "urr" has no approved catalog/);
    const incomplete = { ...enMessages, faqs: { items: [] } } as unknown as typeof enMessages;
    expect(() => assertTranslationGate({ en: incomplete })).toThrow(/empty|missing/);
    expect(() => assertTranslationGate({})).toThrow(/published locale "en" has no approved catalog/);
  });

  it('rejects empty strings inside array entries', () => {
    const withEmptyArrayEntry = structuredClone(enMessages);
    withEmptyArrayEntry.howItWorks.steps[0].title = '';
    expect(translationProblems(withEmptyArrayEntry)).toContain('empty translation howItWorks.steps[0].title');
    expect(() => assertTranslationGate({ en: withEmptyArrayEntry })).toThrow(
      /empty translation howItWorks\.steps\[0\]\.title/,
    );
  });

  it('rejects catalogs that alter protected financial tokens', () => {
    const withChangedToken = structuredClone(enMessages);
    withChangedToken.dashboard.kpis[0].value = 'PKR 48,240';
    expect(translationProblems(withChangedToken)).toEqual(
      expect.arrayContaining([expect.stringContaining('Protected financial tokens changed')]),
    );
    expect(() => assertTranslationGate({ en: withChangedToken })).toThrow(/Protected financial tokens changed/);
  });

  it('accepts a mutable Catalog copy and rejects mismatched interpolation placeholders', () => {
    const catalog: Catalog = structuredClone(enMessages);
    expect(translationProblems(catalog)).toEqual([]);
    catalog.brand.heroEyebrow = 'Hello {name}';
    expect(translationProblems(catalog)).toEqual(
      expect.arrayContaining([expect.stringContaining('Interpolation placeholders changed')]),
    );
    expect(() => assertTranslationGate({ en: catalog })).toThrow(/Interpolation placeholders changed/);
  });
});

describe('shared financial terminology glossary', () => {
  it('defines plain meanings and required qualifications', () => {
    const ids = FINANCIAL_GLOSSARY.map((term) => term.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'flagged-item',
        'needs-review',
        'not-confirmed-loss',
        'example-data',
        'pkr',
        'csv',
        'reference-id',
        'invitation-only',
        'volume-and-access',
      ]),
    );
    expect(FINANCIAL_GLOSSARY.find((term) => term.id === 'pkr')?.treatment).toBe('do_not_translate');
    expect(FINANCIAL_GLOSSARY.find((term) => term.id === 'reference-id')?.treatment).toBe('do_not_translate');
  });

  it('detects any change to protected amounts, currency codes or reference numbers', () => {
    const source = 'PKR 3,500 — SAMPLE-ORD-204 (19.2%) CSV';
    expect(protectedTokens(source)).toEqual(['PKR 3,500', 'SAMPLE-ORD-204', '19.2%', 'CSV']);
    expect(() => assertProtectedTokensPreserved(source, source)).not.toThrow();
    expect(() => assertProtectedTokensPreserved(source, 'PKR 4,500 — SAMPLE-ORD-204 (19.2%) CSV')).toThrow(
      /Protected financial tokens changed/,
    );
    expect(() => assertProtectedTokensPreserved(source, 'PKR 3,500 — SAMPLE-ORD-999 (19.2%) CSV')).toThrow();
  });
});
