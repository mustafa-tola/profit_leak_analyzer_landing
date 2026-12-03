import { describe, expect, it } from 'vitest';
import type {
  FreightFinding,
  FreightJobResult,
  FreightRowCounts,
} from '../../../freight/index';
import {
  buildFileSelectionView,
  buildFinancialSignals,
  buildFindingSummary,
  formatFreightFileSize,
  formatFreightSourceLabel,
} from '../components/freightViewModels';

function makeCounts(overrides: Partial<FreightRowCounts> = {}): FreightRowCounts {
  return { accepted: 3, rejected: 0, duplicateSuppressed: 0, futureExcluded: 0, ...overrides };
}

function makeJob(overrides: Partial<FreightJobResult> = {}): FreightJobResult {
  return {
    jobId: 'JOB-1',
    status: 'OPEN',
    expectedRevenuePaisa: '100000',
    expectedCostPaisa: '60000',
    expectedGrossProfitPaisa: '40000',
    recordedRevenuePaisa: '90000',
    recordedDirectCostPaisa: '60000',
    recordedGrossProfitPaisa: '30000',
    signedVariancePaisa: '-10000',
    adverseVariancePaisa: '10000',
    favourableVariancePaisa: null,
    grossMarginPercent: '33.33',
    receivablesPaisa: '0',
    payablesPaisa: '0',
    comparable: true,
    provisional: false,
    reliability: {
      revenue: 'RELIABLE',
      cost: 'RELIABLE',
      receivables: 'RELIABLE',
      payables: 'RELIABLE',
      baseline: 'RELIABLE',
    },
    ...overrides,
  };
}

function makeFinding(overrides: Partial<FreightFinding> = {}): FreightFinding {
  return {
    stableId: 'finding-1',
    ruleId: 'R01',
    code: 'UNDERBILLING',
    jobId: 'JOB-1',
    entityType: 'JOB',
    entityId: 'JOB-1',
    exposurePaisa: '123456',
    dueStatus: 'OVERDUE',
    severity: 'WARNING',
    status: 'CANDIDATE',
    provisional: false,
    nextAction: 'Check the billed amount with the operations team.',
    explanation: 'Billed amount is below the approved amount.',
    evidence: [
      {
        file: 'customer_transactions.csv',
        sourceRow: 12,
        recordId: 'internal-id',
        reference: 'INV-100',
        amountPaisa: '123456',
      },
    ],
    ...overrides,
  };
}

describe('freightViewModels', () => {
  it('formats file sizes without inventing precision', () => {
    expect(formatFreightFileSize(0)).toBe('0 B');
    expect(formatFreightFileSize(512)).toBe('512 B');
    expect(formatFreightFileSize(1536)).toBe('1.5 KB');
    expect(formatFreightFileSize(2048)).toBe('2 KB');
  });

  it('shows name and size before checks, and counts only after checks', () => {
    expect(
      buildFileSelectionView({ bytes: null, name: '', rowCounts: null }),
    ).toEqual({
      selected: false,
      displayName: '',
      sizeText: '',
      rowCountText: 'Row count appears after checks.',
    });

    expect(
      buildFileSelectionView({
        bytes: new Uint8Array(2048),
        name: ' jobs.csv ',
        rowCounts: null,
      }),
    ).toEqual({
      selected: true,
      displayName: 'jobs.csv',
      sizeText: '2 KB',
      rowCountText: 'Row count appears after checks.',
    });

    const view = buildFileSelectionView({
      bytes: new Uint8Array(2048),
      name: 'jobs.csv',
      rowCounts: makeCounts({ accepted: 12, rejected: 1, duplicateSuppressed: 1, futureExcluded: 1 }),
    });
    expect(view.rowCountText).toBe('12 used · 3 not used');
  });

  it('separates profit, margin, variance and figure-quality signals', () => {
    const signals = buildFinancialSignals(makeJob());
    expect(signals.profit).toEqual({ label: 'Positive profit', kind: 'up', tone: 'success' });
    expect(signals.variance).toEqual({ label: 'Below baseline', kind: 'down', tone: 'error' });
    expect(signals.figureQuality).toEqual({
      label: 'Complete records',
      kind: 'check',
      tone: 'success',
    });

    const partial = buildFinancialSignals(
      makeJob({
        comparable: false,
        signedVariancePaisa: null,
        adverseVariancePaisa: null,
        grossMarginPercent: null,
        provisional: true,
      }),
    );
    expect(partial.margin.label).toBe('Margin not available');
    expect(partial.variance.label).toBe('Not comparable');
    expect(partial.figureQuality.label).toBe('Provisional figures');

    const breakEven = buildFinancialSignals(makeJob({ grossMarginPercent: '0.00' }));
    expect(breakEven.margin.label).toBe('Zero margin');

    const positive = buildFinancialSignals(makeJob({ grossMarginPercent: '12.50' }));
    expect(positive.margin.label).toBe('Positive margin');
  });

  it('labels unpaid invoices as outstanding balances, not confirmed losses', () => {
    const summary = buildFindingSummary(
      makeFinding({ code: 'OUTSTANDING_RECEIVABLE', dueStatus: 'NOT_DUE' }),
    );
    expect(summary.exposureLabel).toBe('Outstanding balance');
    expect(summary.exposureNote).toBe('Outstanding balance · not a confirmed loss.');
  });

  it('uses source labels and document references in finding evidence', () => {
    const summary = buildFindingSummary(makeFinding());
    expect(summary.label).toBe('Underbilling');
    expect(summary.referenceLabel).toBe('Job JOB-1 · Ref INV-100');
    expect(summary.exposureLabel).toBe('Potential exposure');
    expect(summary.exposureText).toBe('PKR 1,234.56');
    expect(summary.exposureNote).toBe('Not a confirmed loss.');
    expect(summary.dueLabel).toBe('Overdue');
    expect(summary.evidence).toEqual([
      {
        key: 'customer_transactions.csv-INV-100-0',
        text: 'Customer invoices and receipts · INV-100 · PKR 1,234.56',
      },
    ]);
    expect(summary.evidence[0].text).not.toContain('row 12');
    expect(summary.evidence[0].text).not.toContain('internal-id');
  });

  it('labels analysis settings without exposing a file name', () => {
    expect(formatFreightSourceLabel('INPUT')).toBe('Analysis settings');
    expect(formatFreightSourceLabel('supplier_transactions.csv')).toBe(
      'Supplier invoices and payments',
    );
  });
});
