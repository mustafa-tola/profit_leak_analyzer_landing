/**
 * Shared financial terminology glossary.
 *
 * Translators and reviewers must use these plain-business-language meanings
 * and keep protected tokens byte-for-byte intact. Qualifications are not
 * marketing wording: weakening them misstates what the product can prove.
 */
export type TermTreatment = 'translate' | 'do_not_translate';

export type GlossaryTerm = {
  id: string;
  english: string;
  plainMeaning: string;
  treatment: TermTreatment;
  guidance: string;
};

export const FINANCIAL_GLOSSARY: readonly GlossaryTerm[] = [
  {
    id: 'expected-vs-recorded',
    english: 'expected money vs. recorded money',
    plainMeaning: 'What your records say should have been paid, compared with what was actually paid.',
    treatment: 'translate',
    guidance: 'Keep both sides of the comparison. Do not replace with technical reconciliation jargon.',
  },
  {
    id: 'flagged-item',
    english: 'flagged item',
    plainMeaning: 'A row where the two amounts do not match and a person needs to check the original record.',
    treatment: 'translate',
    guidance: 'Must always carry the review qualification; never call it a confirmed loss or a proven theft.',
  },
  {
    id: 'needs-review',
    english: 'needs review',
    plainMeaning: 'A person must check the source record before acting.',
    treatment: 'translate',
    guidance: 'Required qualification. Never translate as a confirmed finding, loss or debt.',
  },
  {
    id: 'not-confirmed-loss',
    english: 'It is not a confirmed loss.',
    plainMeaning: 'A mismatch alone does not prove money was lost.',
    treatment: 'translate',
    guidance: 'Required qualification wherever a flagged item or difference is explained.',
  },
  {
    id: 'example-data',
    english: 'Example data / Figures are examples.',
    plainMeaning: 'The screen shows made-up sample figures, not a customer’s real results.',
    treatment: 'translate',
    guidance: 'Required on every sample report and screenshot caption.',
  },
  {
    id: 'pkr',
    english: 'PKR',
    plainMeaning: 'Pakistani rupees, the currency used for all prices and example amounts.',
    treatment: 'do_not_translate',
    guidance: 'Keep the ISO code PKR and the exact numerals. Never convert currency or reformat separators.',
  },
  {
    id: 'csv',
    english: 'CSV',
    plainMeaning: 'A plain table file exported from accounting or order systems.',
    treatment: 'do_not_translate',
    guidance: 'Keep the file format name so owners recognise the files they already have.',
  },
  {
    id: 'reference-id',
    english: 'SAMPLE-ORD-204 / ORD-2041 / SHP-3310',
    plainMeaning: 'Identifiers that link a shown difference back to its original row.',
    treatment: 'do_not_translate',
    guidance: 'Never translate, transliterate, renumber or reverse reference IDs.',
  },
  {
    id: 'invitation-only',
    english: 'New accounts are by invitation.',
    plainMeaning: 'People cannot sign up online; access is granted by invitation.',
    treatment: 'translate',
    guidance: 'Required qualification. Never imply open self-service signup.',
  },
  {
    id: 'volume-and-access',
    english: 'We confirm volume and access before setting up your account.',
    plainMeaning: 'Transaction volume and account permissions are agreed before setup.',
    treatment: 'translate',
    guidance: 'Required pricing qualification; keep the meaning that confirmation happens before setup.',
  },
  {
    id: 'settlement',
    english: 'settlement',
    plainMeaning: 'A payment sent by a courier or customer for a group of orders or jobs.',
    treatment: 'translate',
    guidance: 'Use the everyday word for a payout; do not use an accounting-software term.',
  },
  {
    id: 'balance',
    english: 'balance',
    plainMeaning: 'Money still owed or still to be accounted for.',
    treatment: 'translate',
    guidance: 'Keep distinct from "flagged item"; a balance is not automatically a loss.',
  },
];

/** Tokens that must never be altered by translation or RTL shaping. */
export const PROTECTED_TOKEN_PATTERNS: readonly RegExp[] = [
  /\bPKR\s?-?\d[\d,]*(?:\.\d+)?\b/g,
  /\bSAMPLE-[A-Z]+-\d+\b/g,
  /(?<![\w-])(?:ORD|SHP)-\d+\b/g,
  /\b\d+(?:\.\d+)?%/g,
  /\bCSV\b/g,
  /\bMarginovia\b/g,
];

export function protectedTokens(text: string): string[] {
  return PROTECTED_TOKEN_PATTERNS.flatMap((pattern) => text.match(pattern) ?? []);
}

/** Used by the approval pipeline before any future translation is accepted. */
export function assertProtectedTokensPreserved(source: string, candidate: string): void {
  const expected = protectedTokens(source).sort();
  const actual = protectedTokens(candidate).sort();
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(
      `Protected financial tokens changed: expected [${expected.join(', ')}], got [${actual.join(', ')}]`,
    );
  }
}
