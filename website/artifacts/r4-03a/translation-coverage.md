# R4-03A Translation Coverage

Generated: 2026-12-26T07:36:40.385Z

## Summary

| Metric | Value |
|---|---:|
| Source files scanned | 211 |
| Catalog leaf keys (English source of truth) | 1018 |
| Typed `t(key)` call sites | 769 |
| Unknown catalog keys | 0 |
| Public-facing JSX strings found | 10 |
| Intentional exceptions (allowlisted) | 10 |
| Uncovered public-facing strings | 0 |
| Published locales | en |
| Registered but untranslated locales | ur, urr, sd, pa, ps, br |

### Catalog groups

| Catalog module | Leaf keys |
|---|---:|
| `src/i18n/catalog/data.ts` | 47 |
| `src/i18n/catalog/freight.ts` | 350 |
| `src/i18n/catalog/public.ts` | 153 |
| `src/i18n/catalog/workspace.ts` | 468 |

### Locale script and direction readiness

| Code | Language | BCP-47 | Direction | Published | Catalog |
|---|---|---|---|---|---|
| `en` | English | `en` | ltr | yes | English (complete) |
| `ur` | Urdu (اردو) | `ur-PK` | rtl | no | 0/1018 (untranslated) |
| `urr` | Roman Urdu | `ur-Latn-PK` | ltr | no | 0/1018 (untranslated) |
| `sd` | Sindhi (سنڌي) | `sd-PK` | rtl | no | 0/1018 (untranslated) |
| `pa` | Punjabi (پنجابی, Shahmukhi) | `pa-PK` | rtl | no | 0/1018 (untranslated) |
| `ps` | Pashto (پښتو) | `ps-PK` | rtl | no | 0/1018 (untranslated) |
| `br` | Balochi (بلوچی) | `br-PK` | rtl | no | 0/1018 (untranslated) |

Punjabi (`pa`) is Shahmukhi / RTL; Roman Urdu (`urr`) is `ur-Latn-PK` / LTR with distinct `hreflang` and `og:locale`.

## Uncovered public-facing strings

None.

## Allowlisted exceptions

| Pattern | Reason | Count |
|---|---|---:|
| `^marginovia$` | SVG wordmark brand text (protected token; never translated) | 3 |
| `^seller_id$` | Protected CSV column identifier in requirements notice | 1 |
| `^KB\)$` | File-size unit suffix for numeric upload size (protected token) | 1 |
| `^n8n/sample-data/PLA_Realistic_Mixed_Stress/$` | Protected filesystem path to sample CSV fixtures | 1 |
| `^(?:1|2|3|4|5|6|7|8|9|10)$` | Step numerals and ordinal markers | 0 |
| `^PKR$` | Protected currency code (never translated) | 3 |
| `^(?:KB|MB|CSV|PKR|ID|URL|API|RTO|COD|N/A|ALL|OK|v[0-9.]+)$` | Protected technical/currency token | 0 |
| `^[0-9.,%\s+–-]+$` | Numeric or currency-only display | 0 |
| `Marginovia` | Brand name (protected token) | 1 |
| `SAMPLE-ORD-204|ORD-2041|SHP-3310` | Protected reference number | 0 |

## Missing translation keys

All 769 static `t(key)` call sites resolve to a key in the English catalog (unknown keys: 0); `tsc --noEmit` enforces `MessageKey` typing and `translationProblems()` enforces complete key parity before a locale can be approved.
For the six registered but unapproved languages, **all 1018 catalog keys are untranslated**; no catalogs exist for them and `APPROVED_TRANSLATIONS` stays English-only.
