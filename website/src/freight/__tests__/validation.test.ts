import { describe, expect, it } from 'vitest';
import {
  analyzeFreight,
  type FreightAnalysisOutcome,
  type FreightBlockedResult,
  type FreightRunResult,
} from '../index';
import { analyzeSample, SAMPLE_CUTOFF } from './support/fixtures';
import { mutateSample, renameHeaderCell, replaceCell } from './support/csv';
import { expectDiagnostic } from './support/invariants';

// Limitation 1: an invalid analysis cutoff is reported as an ERROR-severity INVALID_DATE
// diagnostic on INPUT (status BLOCKED), not as a BLOCK-severity diagnostic.
// Limitation 2: a blank receipt related_invoice_ref is reported as INVALID_CONDITIONAL_FIELD,
// not REQUIRED_FIELD_MISSING. This pre-existing code differs from the written contract.

function blocked(outcome: FreightAnalysisOutcome): FreightBlockedResult {
  if (outcome.status !== 'BLOCKED') throw new Error('expected BLOCKED outcome');
  return outcome;
}

function partialRun(
  outcome: FreightAnalysisOutcome,
): FreightRunResult {
  if (outcome.status === 'BLOCKED') throw new Error('expected a non-blocked run');
  expect(outcome.status).toBe('PARTIAL_DATA');
  return outcome;
}

function runWith(files: Parameters<typeof analyzeFreight>[0]['files']): FreightAnalysisOutcome {
  return analyzeFreight({ cutoff: SAMPLE_CUTOFF, files });
}

describe('input validation and quarantine diagnostics', () => {
  it('blocks when a required file is missing', () => {
    const outcome = blocked(analyzeSample({ files: { jobs: null } }));
    expect(outcome.diagnostics).toEqual([
      {
        code: 'FILE_MISSING',
        severity: 'BLOCK',
        file: 'jobs.csv',
        sourceRow: null,
        field: null,
        message: 'A required input file is missing.',
        affectedReferences: [],
      },
    ]);
  });

  it('blocks when a jobs header is renamed with its arity preserved', () => {
    const files = mutateSample((rows) => {
      rows.jobs = renameHeaderCell(rows.jobs, 'jobs', 'job_id', 'JOB_ID');
    });
    const outcome = blocked(runWith(files));
    expect(outcome.diagnostics).toEqual([
      {
        code: 'INVALID_HEADER',
        severity: 'BLOCK',
        file: 'jobs.csv',
        sourceRow: null,
        field: null,
        message: 'The file header does not match the required header.',
        affectedReferences: [],
      },
    ]);
  });

  it('blocks when a job primary key is blank', () => {
    const files = mutateSample((rows) => {
      rows.jobs = replaceCell(rows.jobs, 'jobs', 2, 'job_id', '');
    });
    const outcome = blocked(runWith(files));
    expectDiagnostic(outcome.diagnostics, {
      code: 'MISSING_PRIMARY_KEY',
      severity: 'BLOCK',
      file: 'jobs.csv',
      sourceRow: 2,
      field: 'job_id',
    });
  });

  it('blocks when a job primary key is duplicated', () => {
    const files = mutateSample((rows) => {
      rows.jobs = replaceCell(rows.jobs, 'jobs', 3, 'job_id', 'FF-001');
    });
    const outcome = blocked(runWith(files));
    expectDiagnostic(outcome.diagnostics, {
      code: 'DUPLICATE_JOB_ID',
      severity: 'BLOCK',
      file: 'jobs.csv',
      sourceRow: 3,
      jobId: 'FF-001',
      field: 'job_id',
    });
  });

  it('blocks an impossible analysis cutoff with the exact INPUT diagnostic', () => {
    const outcome = blocked(analyzeSample({ cutoff: '2026-02-30' }));
    expect(outcome.diagnostics).toEqual([
      {
        code: 'INVALID_DATE',
        severity: 'ERROR',
        file: 'INPUT',
        sourceRow: null,
        field: 'cutoff',
        message: 'Analysis cutoff "2026-02-30" is not a real Gregorian YYYY-MM-DD date.',
        affectedReferences: [],
      },
    ]);
  });

  it('exposes only status and diagnostics on a blocked result', () => {
    const outcome = blocked(analyzeSample({ files: { jobs: null } }));
    expect([...Object.keys(outcome)].sort()).toEqual(['diagnostics', 'status']);
  });

  it.each(['1,000', '1.234'])(
    'quarantines customer row 2 with amount %s',
    (amount) => {
      const files = mutateSample((rows) => {
        rows.customerTransactions = replaceCell(
          rows.customerTransactions,
          'customerTransactions',
          2,
          'amount',
          amount,
        );
      });
      const result = partialRun(runWith(files));
      expectDiagnostic(result.diagnostics, {
        code: 'INVALID_AMOUNT',
        severity: 'ERROR',
        file: 'customer_transactions.csv',
        sourceRow: 2,
        recordId: 'C-001-INV',
        field: 'amount',
      });
      expect(result.rowCounts.customerTransactions).toEqual({
        accepted: 25,
        rejected: 3,
        duplicateSuppressed: 0,
        futureExcluded: 1,
      });
    },
  );

  it('quarantines a supplier transaction dated on an impossible day', () => {
    const files = mutateSample((rows) => {
      rows.supplierTransactions = replaceCell(
        rows.supplierTransactions,
        'supplierTransactions',
        2,
        'transaction_date',
        '2026-02-30',
      );
    });
    const result = partialRun(runWith(files));
    expectDiagnostic(result.diagnostics, {
      code: 'INVALID_DATE',
      severity: 'ERROR',
      file: 'supplier_transactions.csv',
      sourceRow: 2,
      recordId: 'S-001-A',
      field: 'transaction_date',
    });
  });

  it('quarantines a transaction pointing at an unknown job', () => {
    const files = mutateSample((rows) => {
      rows.customerTransactions = replaceCell(
        rows.customerTransactions,
        'customerTransactions',
        2,
        'job_id',
        'FF-999',
      );
    });
    const result = partialRun(runWith(files));
    expectDiagnostic(result.diagnostics, {
      code: 'UNKNOWN_JOB',
      severity: 'ERROR',
      file: 'customer_transactions.csv',
      sourceRow: 2,
      recordId: 'C-001-INV',
      field: 'job_id',
    });
  });

  it('reports a blank receipt reference as INVALID_CONDITIONAL_FIELD', () => {
    const files = mutateSample((rows) => {
      rows.customerTransactions = replaceCell(
        rows.customerTransactions,
        'customerTransactions',
        3,
        'related_invoice_ref',
        '',
      );
    });
    const result = partialRun(runWith(files));
    expectDiagnostic(result.diagnostics, {
      code: 'INVALID_CONDITIONAL_FIELD',
      severity: 'ERROR',
      file: 'customer_transactions.csv',
      sourceRow: 3,
      recordId: 'C-001-REC',
      field: 'related_invoice_ref',
    });
  });

  it('reports a blank amount as REQUIRED_FIELD_MISSING with the exact message', () => {
    const files = mutateSample((rows) => {
      rows.customerTransactions = replaceCell(
        rows.customerTransactions,
        'customerTransactions',
        2,
        'amount',
        '',
      );
    });
    const result = partialRun(runWith(files));
    expectDiagnostic(result.diagnostics, {
      code: 'REQUIRED_FIELD_MISSING',
      severity: 'ERROR',
      file: 'customer_transactions.csv',
      sourceRow: 2,
      recordId: 'C-001-INV',
      field: 'amount',
      message: 'Required field amount is blank; the row is quarantined.',
    });
  });

  it('keeps the pre-existing customer mismatch in PARTIAL_DATA', () => {
    const result = partialRun(analyzeSample());
    expectDiagnostic(result.diagnostics, {
      code: 'CUSTOMER_MISMATCH',
      severity: 'ERROR',
      file: 'customer_transactions.csv',
      sourceRow: 29,
      recordId: 'C-BAD-REF',
      field: 'customer_id',
    });
  });

  it('rejects both conditional fields when a non-reimbursable supplier invoice carries them', () => {
    const files = mutateSample((rows) => {
      rows.supplierTransactions = replaceCell(
        rows.supplierTransactions,
        'supplierTransactions',
        32,
        'reimbursable',
        'FALSE',
      );
    });
    const result = partialRun(runWith(files));
    for (const field of ['charge_ref', 'approved_recovery_amount']) {
      expectDiagnostic(result.diagnostics, {
        code: 'INVALID_CONDITIONAL_FIELD',
        severity: 'ERROR',
        file: 'supplier_transactions.csv',
        sourceRow: 32,
        recordId: 'S-007-B',
        field,
      });
    }
  });
});
