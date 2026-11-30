import { describe, expect, it } from 'vitest';
import type { FreightRunResult } from '../index';
import {
  analyzeSample,
  readExpectedManifest,
  type ExpectedManifest,
} from './support/fixtures';
import { assertExactKeys, expectPaisa } from './support/invariants';

const MANIFEST_FIELDS = [
  'cutoff',
  'schemaVersion',
  'ruleVersion',
  'status',
  'fingerprint',
  'rowCounts',
  'dashboard',
  'jobs',
  'invoiceBalances',
  'findings',
  'diagnostics',
] as const;

const RESULT_KEYS = [
  'analysisCutoff',
  'cutoff',
  'dashboard',
  'diagnostics',
  'findings',
  'fingerprint',
  'invoiceBalances',
  'jobOrigins',
  'jobs',
  'rowCounts',
  'ruleVersion',
  'runId',
  'schemaVersion',
  'sourceFiles',
  'status',
] as const;

function sampleRun(): FreightRunResult {
  const outcome = analyzeSample();
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

function manifestProjection(manifest: ExpectedManifest): Record<string, unknown> {
  return Object.fromEntries(MANIFEST_FIELDS.map((field) => [field, manifest[field]]));
}

function resultProjection(result: FreightRunResult): Record<string, unknown> {
  return Object.fromEntries(MANIFEST_FIELDS.map((field) => [field, result[field]]));
}

describe('frozen golden fixture', () => {
  it('matches every manifest-declared field with exact array order', () => {
    const manifest = readExpectedManifest();
    const result = sampleRun();

    expect(resultProjection(result)).toEqual(manifestProjection(manifest));
    for (const field of MANIFEST_FIELDS) {
      const actual = result[field];
      const expected = manifest[field];
      if (Array.isArray(actual) && Array.isArray(expected)) {
        expect(actual.map((entry) => JSON.stringify(entry))).toEqual(
          expected.map((entry) => JSON.stringify(entry)),
        );
      }
    }
  });

  it('exposes exactly the public result and dashboard key sets', () => {
    const manifest = readExpectedManifest();
    const result = sampleRun();

    assertExactKeys(result, RESULT_KEYS);
    assertExactKeys(result.dashboard, Object.keys(manifest.dashboard));
    const allKeys = [...Object.keys(result), ...Object.keys(result.dashboard)].join(' ').toLowerCase();
    expect(allKeys).not.toContain('confirmed');
    expect(allKeys).not.toContain('loss');
  });

  it('reproduces the exact FF-001 job, invoice and finding values', () => {
    const result = sampleRun();
    const job = result.jobs.find((candidate) => candidate.jobId === 'FF-001');
    expect(job).toBeDefined();
    expect(job).toEqual({
      jobId: 'FF-001',
      status: 'BILLABLE',
      expectedRevenuePaisa: '25000000',
      expectedCostPaisa: '20000000',
      expectedGrossProfitPaisa: '5000000',
      recordedRevenuePaisa: '23500000',
      recordedDirectCostPaisa: '21700000',
      recordedGrossProfitPaisa: '1800000',
      signedVariancePaisa: '-3200000',
      adverseVariancePaisa: '3200000',
      favourableVariancePaisa: '0',
      grossMarginPercent: '7.66',
      receivablesPaisa: '3500000',
      payablesPaisa: '2700000',
      comparable: true,
      provisional: false,
      reliability: {
        revenue: 'RELIABLE',
        cost: 'RELIABLE',
        receivables: 'RELIABLE',
        payables: 'RELIABLE',
        baseline: 'RELIABLE',
      },
    });

    const invoice = result.invoiceBalances.find((balance) => balance.recordId === 'C-001-INV');
    expect(invoice).toBeDefined();
    expectPaisa(invoice?.paidPaisa, '20000000');
    expectPaisa(invoice?.allocatedPaisa, '20000000');
    expectPaisa(invoice?.outstandingPaisa, '3500000');
    expectPaisa(invoice?.excessPaisa, '0');
    expect(invoice?.dueDate).toBe('2026-11-20');
    expect(invoice?.status).toBe('OVERDUE');

    const ff001Findings = result.findings.filter((finding) => finding.jobId === 'FF-001');
    for (const [ruleId, exposure] of [
      ['R01', '1500000'],
      ['R02', '1700000'],
      ['R03', '3500000'],
    ] as const) {
      const matches = ff001Findings.filter((finding) => finding.ruleId === ruleId);
      expect(matches).toHaveLength(1);
      expectPaisa(matches[0]?.exposurePaisa, exposure);
    }
    expect(ff001Findings.some((finding) => finding.ruleId === 'R04')).toBe(false);
    expect(ff001Findings.some((finding) => finding.ruleId === 'R06')).toBe(false);
  });

  it('reconciles all three source-file row counts', () => {
    const result = sampleRun();
    expect(result.rowCounts).toEqual({
      jobs: { accepted: 12, rejected: 0, duplicateSuppressed: 0, futureExcluded: 0 },
      customerTransactions: { accepted: 27, rejected: 1, duplicateSuppressed: 0, futureExcluded: 1 },
      supplierTransactions: {
        accepted: 49,
        rejected: 4,
        duplicateSuppressed: 1,
        futureExcluded: 1,
      },
    });
  });
});
