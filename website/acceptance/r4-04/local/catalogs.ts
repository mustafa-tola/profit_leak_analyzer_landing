/**
 * Local-only acceptance catalogs built from the reviewed flat drafts.
 *
 * Mirrors `catalog(flat)` in `review/entry.tsx` without touching production
 * sources: the English tree defines the nested shape, and each leaf is filled
 * from the reviewed 1188-key flat JSON draft. The production translation gate
 * (`assertTranslationGate()` in `src/i18n/translations.ts`) validates both
 * catalogs on import.
 */
import urFlat from '../../../review/ur.json';
import urrFlat from '../../../review/urr.json';
import { enMessages, type Catalog } from '../../../src/i18n/enMessages';

type Flat = Record<string, string>;

function catalog(flat: Flat): Catalog {
  function visit(value: unknown, key = ''): unknown {
    if (Array.isArray(value)) return value.map((item, index) => visit(item, `${key}[${index}]`));
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([childKey, childValue]) => [
          childKey,
          visit(childValue, key ? `${key}.${childKey}` : childKey),
        ]),
      );
    }
    const translated = flat[key];
    if (typeof translated !== 'string') {
      throw new Error(`Local draft is missing leaf ${key}`);
    }
    return translated;
  }
  return visit(enMessages) as Catalog;
}

export const localCatalogs = {
  ur: catalog(urFlat),
  urr: catalog(urrFlat),
};
