import { describe, expect, it } from 'vitest';
import {
  FREIGHT_DIAGNOSTIC_TITLES,
  FREIGHT_DUE_STATUS_LABELS,
  FREIGHT_FINDING_LABELS,
  FREIGHT_RELIABILITY_LABELS,
  FREIGHT_STATUS_BANNERS,
  formatFreightDate,
  formatFreightMoneyOrDash,
  formatFreightPaisa,
  formatFreightPercent,
} from '../freightFormat';

describe('freightFormat', () => {
  it('formats positive paisa with local grouping', () => {
    expect(formatFreightPaisa('123456')).toBe('PKR 1,234.56');
    expect(formatFreightPaisa('100')).toBe('PKR 1.00');
  });

  it('formats negative paisa', () => {
    expect(formatFreightPaisa('-123456')).toBe('-PKR 1,234.56');
  });

  it('formats null and zero paisa differently', () => {
    expect(formatFreightPaisa(null)).toBe('Unknown');
    expect(formatFreightMoneyOrDash(null)).toBe('—');
    expect(formatFreightPaisa('0')).toBe('PKR 0.00');
  });

  it('formats missing and known percentages', () => {
    expect(formatFreightPercent(null)).toBe('N/A');
    expect(formatFreightPercent('7.66')).toBe('7.66%');
    expect(formatFreightPercent('0.00')).toBe('0.00%');
  });

  it('formats an ISO date as local midnight without a UTC shift', () => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    expect(formatFreightDate('2026-11-29', { locale: 'en-GB', timeZone })).toBe('29 Nov 2026');
    expect(formatFreightDate(null)).toBe('Unknown');
  });

  it('maps all six finding codes to plain labels', () => {
    const labels = Object.values(FREIGHT_FINDING_LABELS);
    expect(labels).toHaveLength(6);
    expect(labels).toEqual([
      'Underbilling',
      'Excess supplier charges',
      'Unpaid customer invoices',
      'Unbilled reimbursements',
      'Duplicate supplier invoices',
      'Negative job margin',
    ]);
  });

  it('maps all due statuses to plain labels', () => {
    expect(Object.values(FREIGHT_DUE_STATUS_LABELS)).toEqual([
      'Settled',
      'Overdue',
      'Not yet due',
      'Due today',
      'Due date unknown',
    ]);
  });

  it('maps reliability values to plain labels', () => {
    expect(FREIGHT_RELIABILITY_LABELS).toEqual({
      RELIABLE: 'Complete',
      PARTIAL: 'Some records missing',
      UNKNOWN: 'Unknown',
    });
  });

  it('maps diagnostic codes to plain titles', () => {
    expect(FREIGHT_DIAGNOSTIC_TITLES.FILE_MISSING).toBe('A required file is missing');
    expect(FREIGHT_DIAGNOSTIC_TITLES.UNKNOWN_DUE_DATE).toBe('A due date is missing');
    expect(FREIGHT_DIAGNOSTIC_TITLES.EXCESS_PAYMENT).toBe('A payment is larger than its invoice');
  });

  it('keeps status banner text distinct', () => {
    const banners = Object.values(FREIGHT_STATUS_BANNERS);
    expect(new Set(banners).size).toBe(banners.length);
    expect(FREIGHT_STATUS_BANNERS.empty).toBe('No analysis yet');
    expect(FREIGHT_STATUS_BANNERS.loading).toBe('Checking the files…');
    expect(FREIGHT_STATUS_BANNERS.blocked).toBe('Nothing was analysed');
    expect(FREIGHT_STATUS_BANNERS.partial).toBe('Some records were not used');
    expect(FREIGHT_STATUS_BANNERS.success).toBe('Checks passed. You can review the dashboard.');
  });
});
