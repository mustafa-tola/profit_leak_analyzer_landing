import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { enMessages, type Catalog } from '../enMessages';
import { DEFAULT_LOCALE_CONTEXT, LocaleContext } from '../localeContext';
import { assertProtectedTokensPreserved } from '../glossary';
import { createTranslator, useTranslation, type MessageKey, type Translate } from '../useTranslation';

/** Mounts the real hook inside a test locale context without a DOM or provider clash. */
function translatorFor(messages: Catalog): Translate {
  let captured: Translate | undefined;
  function Capture() {
    captured = useTranslation();
    return null;
  }
  renderToStaticMarkup(
    <LocaleContext.Provider value={{ ...DEFAULT_LOCALE_CONTEXT, messages }}>
      <Capture />
    </LocaleContext.Provider>,
  );
  if (!captured) throw new Error('useTranslation did not return a translator');
  return captured;
}

describe('useTranslation', () => {
  it('resolves dotted and indexed paths from the active catalog', () => {
    const t = translatorFor(enMessages);
    expect(t('brand.heroHeading')).toBe(enMessages.brand.heroHeading);
    expect(t('qualifications.flaggedNeedsReview')).toBe(enMessages.qualifications.flaggedNeedsReview);
    expect(t('navigation.primary[0].label')).toBe(enMessages.navigation.primary[0].label);
    expect(t('howItWorks.steps[0].title')).toBe(enMessages.howItWorks.steps[0].title);
    expect(t('pricing.tiers[0].features[0]')).toBe(enMessages.pricing.tiers[0].features[0]);
    expect(t('leadForm.volumeOptions[1]')).toBe(enMessages.leadForm.volumeOptions[1]);
  });

  it('substitutes only {param} tokens, leaving unknown and non-matching braces intact', () => {
    const catalog: Catalog = structuredClone(enMessages);
    catalog.qualifications.sampleData = 'Rows: {count}, currency: {currency}, missing: {unknown}, literal: {a-b}';
    const t = translatorFor(catalog);

    expect(t('qualifications.sampleData', { count: 3, currency: 'PKR' })).toBe(
      'Rows: 3, currency: PKR, missing: {unknown}, literal: {a-b}',
    );
    expect(t('qualifications.sampleData')).toBe(
      'Rows: {count}, currency: {currency}, missing: {unknown}, literal: {a-b}',
    );
    expect(t('qualifications.sampleData', { count: '$&', currency: 0 })).toBe(
      'Rows: $&, currency: 0, missing: {unknown}, literal: {a-b}',
    );
  });

  it('falls back to English for empty, missing or inherited paths', () => {
    const empty: Catalog = structuredClone(enMessages);
    empty.qualifications.sampleData = '   ';
    expect(translatorFor(empty)('qualifications.sampleData')).toBe(enMessages.qualifications.sampleData);

    const missing = structuredClone(enMessages) as Catalog;
    delete (missing as unknown as Record<string, unknown>).qualifications;
    expect(translatorFor(missing)('qualifications.sampleData')).toBe(enMessages.qualifications.sampleData);

    const t = translatorFor(enMessages);
    expect(t('constructor' as MessageKey)).toBe('constructor');
    expect(t('qualifications.__proto__' as MessageKey)).toBe('qualifications.__proto__');
  });

  it('preserves protected financial tokens through interpolation', () => {
    const catalog: Catalog = structuredClone(enMessages);
    catalog.qualifications.figuresAreExamples =
      'SAMPLE-ORD-204: {count} rows, PKR 3,500 (19.2%) CSV, Marginovia';
    const source = 'SAMPLE-ORD-204 PKR 3,500 19.2% CSV Marginovia';
    const result = createTranslator(catalog)('qualifications.figuresAreExamples', { count: 2 });

    expect(result).toBe('SAMPLE-ORD-204: 2 rows, PKR 3,500 (19.2%) CSV, Marginovia');
    expect(() => assertProtectedTokensPreserved(source, result)).not.toThrow();
    expect(createTranslator(enMessages)('qualifications.figuresAreExamples')).toBe(
      enMessages.qualifications.figuresAreExamples,
    );
  });
});
