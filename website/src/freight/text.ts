import { MAX_IDENTIFIER_CODE_POINTS, MAX_TEXT_CODE_POINTS } from './constants';

const IDENTIFIER_FIELDS = new Set<string>([
  'job_id',
  'record_id',
  'customer_id',
  'supplier_id',
  'document_ref',
  'related_invoice_ref',
  'charge_ref',
]);

export type TextValidationReason = 'BLANK' | 'CONTROL_OR_BOM' | 'TOO_LONG' | null;

export interface TextValidation {
  ok: boolean;
  reason: TextValidationReason;
  maxLength: number;
}

export function trimField(raw: string): string {
  return raw.trim();
}

export function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

export function codePointLength(value: string): number {
  let count = 0;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    count += 1;
    if (code >= 0xd800 && code <= 0xdbff && index + 1 < value.length) {
      const next = value.charCodeAt(index + 1);
      if (next >= 0xdc00 && next <= 0xdfff) index += 1;
    }
  }
  return count;
}

export function hasControlOrBom(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 0x20 || code === 0x7f || code === 0xfeff) return true;
  }
  return false;
}

export function maxLengthForField(field: string): number {
  return IDENTIFIER_FIELDS.has(field) ? MAX_IDENTIFIER_CODE_POINTS : MAX_TEXT_CODE_POINTS;
}

export function validateText(value: string, field: string, required: boolean): TextValidation {
  const maxLength = maxLengthForField(field);
  if (required && isBlank(value)) return { ok: false, reason: 'BLANK', maxLength };
  if (hasControlOrBom(value)) return { ok: false, reason: 'CONTROL_OR_BOM', maxLength };
  if (codePointLength(value) > maxLength) return { ok: false, reason: 'TOO_LONG', maxLength };
  return { ok: true, reason: null, maxLength };
}
