import { describe, expect, it } from 'vitest';
import {
  buildFreightFingerprint,
  buildFreightRunId,
  fnv1a64Hex,
  freightFindingId,
  type FreightFileKey,
  type FreightRunResult,
} from '../index';
import { analyzeSample, readFixtureBytes, SAMPLE_CUTOFF } from './support/fixtures';
import { rowsFromBytes } from './support/csv';
import { independentFingerprint } from './support/hash';
import { expectDiagnostic } from './support/invariants';

function sampleRun(): FreightRunResult {
  const outcome = analyzeSample();
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

function rawRows(): Record<FreightFileKey, string[][]> {
  return {
    jobs: rowsFromBytes(readFixtureBytes('jobs.csv')),
    customerTransactions: rowsFromBytes(readFixtureBytes('customer_transactions.csv')),
    supplierTransactions: rowsFromBytes(readFixtureBytes('supplier_transactions.csv')),
  };
}

describe('run determinism and stable identity', () => {
  it('returns a fully deep-equal result across two fresh runs', () => {
    expect(analyzeSample()).toEqual(analyzeSample());
  });

  it('excludes only future-dated rows and reports them once each', () => {
    const result = sampleRun();
    const future = result.diagnostics.filter((diagnostic) => diagnostic.code === 'FUTURE_EXCLUDED');
    expect(future).toHaveLength(2);
    expectDiagnostic(result.diagnostics, {
      code: 'FUTURE_EXCLUDED',
      severity: 'INFO',
      file: 'customer_transactions.csv',
      sourceRow: 30,
      recordId: 'C-FUT-REC',
      field: 'transaction_date',
    });
    expectDiagnostic(result.diagnostics, {
      code: 'FUTURE_EXCLUDED',
      severity: 'INFO',
      file: 'supplier_transactions.csv',
      sourceRow: 56,
      recordId: 'S-FUT',
      field: 'transaction_date',
    });
    expect(result.rowCounts.customerTransactions.futureExcluded).toBe(1);
    expect(result.rowCounts.supplierTransactions.futureExcluded).toBe(1);
    expect(result.invoiceBalances.some((balance) => balance.documentRef === 'CR-FUT')).toBe(false);
    expect(result.invoiceBalances.some((balance) => balance.documentRef === 'SI-FUT')).toBe(false);
  });

  it('agrees with the public FNV, fingerprint, row count and run-id helpers', () => {
    const result = sampleRun();
    expect(fnv1a64Hex('hello')).toBe('a430d84680aabd0b');
    expect(result.fingerprint).toEqual({
      algorithm: 'fnv1a64-over-sorted-canonical-rows-v1',
      value: 'fnv1a64:486cb30005d16ca1',
      sourceDataRowCount: 96,
    });
    expect(buildFreightFingerprint({
      rowsByFile: rawRows(),
      schemaVersion: result.schemaVersion,
      ruleVersion: result.ruleVersion,
      cutoff: result.cutoff,
    })).toEqual(result.fingerprint);
    expect(buildFreightRunId({
      schemaVersion: result.schemaVersion,
      ruleVersion: result.ruleVersion,
      cutoff: result.cutoff,
      fingerprint: result.fingerprint,
    })).toBe(result.runId);
    expect(result.runId).toBe('run:190848a5f06bb568');
    expect(result.cutoff).toBe(SAMPLE_CUTOFF);
  });

  it('reproduces the fingerprint with an independent canonical-row oracle', () => {
    const result = sampleRun();
    expect(
      independentFingerprint(
        rawRows(),
        result.schemaVersion,
        result.ruleVersion,
        result.cutoff,
      ),
    ).toEqual({
      value: result.fingerprint.value,
      sourceDataRowCount: result.fingerprint.sourceDataRowCount,
    });
  });

  it('derives stable finding IDs from rule, job and entity identity', () => {
    const result = sampleRun();
    const r01 = freightFindingId({
      ruleId: 'R01',
      jobId: 'FF-001',
      entityType: 'JOB',
      entityId: 'FF-001',
    });
    const r05 = freightFindingId({
      ruleId: 'R05',
      jobId: 'FF-009',
      entityType: 'SUPPLIER_INVOICE_GROUP',
      entityId: 'SI-009-DUP',
    });
    expect(r01).toBe('finding:4d3c8e1507002640');
    expect(r05).toBe('finding:281574f42cfecd69');
    expect(result.findings.find((finding) => finding.ruleId === 'R01')?.stableId).toBe(r01);
    expect(result.findings.find((finding) => finding.ruleId === 'R05')?.stableId).toBe(r05);
  });
});
