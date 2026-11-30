import { describe, expect, it } from 'vitest';
import {
  analyzeFreight,
  formatFreightPkrCell,
  type FreightRunResult,
} from '../index';
import { analyzeSample, SAMPLE_CUTOFF } from './support/fixtures';
import { buildDataRows, filesFromRows, mutateSample, replaceCell } from './support/csv';
import { expectDiagnostic, expectPaisa } from './support/invariants';

function runFrom(outcome: ReturnType<typeof analyzeSample>): FreightRunResult {
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

function runWith(files: Parameters<typeof analyzeFreight>[0]['files']): FreightRunResult {
  const outcome = analyzeFreight({ cutoff: SAMPLE_CUTOFF, files });
  if (outcome.status === 'BLOCKED') throw new Error('mutated fixture unexpectedly blocked');
  return outcome;
}

describe('baseline and coverage reliability', () => {
  it('treats FF-011 blank expected values as an unknown baseline', () => {
    const result = runFrom(analyzeSample());
    const job = result.jobs.find((candidate) => candidate.jobId === 'FF-011');
    expectPaisa(job?.expectedRevenuePaisa, null);
    expectPaisa(job?.expectedCostPaisa, null);
    expectPaisa(job?.expectedGrossProfitPaisa, null);
    expectPaisa(job?.signedVariancePaisa, null);
    expect(job?.grossMarginPercent).toBe('33.33');
    expect(result.status).toBe('PARTIAL_DATA');
    expectDiagnostic(result.diagnostics, {
      code: 'UNKNOWN_BASELINE',
      severity: 'WARNING',
      file: 'jobs.csv',
      sourceRow: 12,
      jobId: 'FF-011',
      field: null,
    });
  });

  it('accepts known-zero expected values as a reliable baseline', () => {
    const files = mutateSample((rows) => {
      rows.jobs = replaceCell(rows.jobs, 'jobs', 5, 'expected_revenue', '0');
      rows.jobs = replaceCell(rows.jobs, 'jobs', 5, 'expected_cost', '0');
    });
    const result = runWith(files);
    const job = result.jobs.find((candidate) => candidate.jobId === 'FF-004');
    expectPaisa(job?.expectedRevenuePaisa, '0');
    expectPaisa(job?.expectedCostPaisa, '0');
    expectPaisa(job?.expectedGrossProfitPaisa, '0');
    expectPaisa(job?.signedVariancePaisa, '3000000');
    expect(job?.reliability.baseline).toBe('RELIABLE');
    expect(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === 'UNKNOWN_BASELINE' && diagnostic.jobId === 'FF-004',
      ),
    ).toBe(false);
  });

  it('marks FF-012 cost and payables partial and its R02 provisional', () => {
    const result = runFrom(analyzeSample());
    const job = result.jobs.find((candidate) => candidate.jobId === 'FF-012');
    expect(job?.reliability.cost).toBe('PARTIAL');
    expect(job?.reliability.payables).toBe('PARTIAL');
    expect(job?.comparable).toBe(false);
    expect(job?.provisional).toBe(true);
    expectPaisa(job?.signedVariancePaisa, null);
    expectDiagnostic(result.diagnostics, {
      code: 'INCOMPLETE_COVERAGE',
      severity: 'WARNING',
      file: 'jobs.csv',
      sourceRow: 13,
      jobId: 'FF-012',
      field: 'cost_complete',
    });
    const r02 = result.findings.find(
      (finding) => finding.ruleId === 'R02' && finding.jobId === 'FF-012',
    );
    expect(r02?.provisional).toBe(true);
  });

  it('completes a minimal zero job with header-only transaction files', () => {
    const files = filesFromRows({
      jobs: buildDataRows('jobs', [
        [
          'FF-ZERO',
          'CZERO',
          '2026-11-01',
          'IMPORT',
          'SEA',
          'CLOSED',
          '0',
          '0',
          'TRUE',
          'TRUE',
          'Karachi',
          'Karachi',
        ],
      ]),
      customerTransactions: buildDataRows('customerTransactions', []),
      supplierTransactions: buildDataRows('supplierTransactions', []),
    });
    const outcome = analyzeFreight({ cutoff: SAMPLE_CUTOFF, files });
    if (outcome.status === 'BLOCKED') throw new Error('minimal zero job unexpectedly blocked');
    expect(outcome.status).toBe('COMPLETE');
    expect(outcome.jobs).toHaveLength(1);
    const job = outcome.jobs[0];
    expectPaisa(job.recordedRevenuePaisa, '0');
    expectPaisa(job.recordedDirectCostPaisa, '0');
    expectPaisa(job.recordedGrossProfitPaisa, '0');
    expectPaisa(job.expectedRevenuePaisa, '0');
    expectPaisa(job.expectedCostPaisa, '0');
    expect(job.grossMarginPercent).toBeNull();
    expect(outcome.findings).toEqual([]);
    expect(outcome.diagnostics).toEqual([]);
  });

  it('preserves exact paisa totals for fractional supplier invoices', () => {
    const files = mutateSample((rows) => {
      rows.supplierTransactions = replaceCell(
        rows.supplierTransactions,
        'supplierTransactions',
        18,
        'amount',
        formatFreightPkrCell('4000001'),
      );
      rows.supplierTransactions = replaceCell(
        rows.supplierTransactions,
        'supplierTransactions',
        19,
        'amount',
        formatFreightPkrCell('2999999'),
      );
    });
    const result = runWith(files);
    const job = result.jobs.find((candidate) => candidate.jobId === 'FF-004');
    expectPaisa(job?.recordedDirectCostPaisa, '7000000');
    expectPaisa(job?.recordedGrossProfitPaisa, '3000000');
    expect(job?.grossMarginPercent).toBe('30.00');
  });
});
