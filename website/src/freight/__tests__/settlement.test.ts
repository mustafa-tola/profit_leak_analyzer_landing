import { describe, expect, it } from 'vitest';
import { analyzeFreight, type FreightRunResult } from '../index';
import { analyzeSample, SAMPLE_CUTOFF } from './support/fixtures';
import { appendRow, mutateSample, replaceCell } from './support/csv';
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

describe('settlement and due-status behaviour', () => {
  it('keeps the partially paid CI-006 invoice and its R03 exposure', () => {
    const result = runFrom(analyzeSample());
    const invoice = result.invoiceBalances.find((balance) => balance.documentRef === 'CI-006');
    expect(invoice).toBeDefined();
    expectPaisa(invoice?.paidPaisa, '7000000');
    expectPaisa(invoice?.allocatedPaisa, '7000000');
    expectPaisa(invoice?.outstandingPaisa, '3000000');
    expectPaisa(invoice?.excessPaisa, '0');
    expect(invoice?.status).toBe('NOT_DUE');

    const r03 = result.findings.filter(
      (finding) => finding.ruleId === 'R03' && finding.entityId === 'CI-006',
    );
    expect(r03).toHaveLength(1);
    expectPaisa(r03[0]?.exposurePaisa, '3000000');
  });

  it('settles CI-006 after receipts are increased and reports the excess separately', () => {
    const files = mutateSample((rows) => {
      rows.customerTransactions = replaceCell(
        rows.customerTransactions,
        'customerTransactions',
        14,
        'amount',
        '70000',
      );
      rows.customerTransactions = replaceCell(
        rows.customerTransactions,
        'customerTransactions',
        15,
        'amount',
        '50000',
      );
    });
    const result = runWith(files);
    const invoice = result.invoiceBalances.find((balance) => balance.documentRef === 'CI-006');
    expectPaisa(invoice?.paidPaisa, '12000000');
    expectPaisa(invoice?.allocatedPaisa, '10000000');
    expectPaisa(invoice?.outstandingPaisa, '0');
    expectPaisa(invoice?.excessPaisa, '2000000');
    expect(invoice?.status).toBe('SETTLED');

    expect(
      result.findings.some(
        (finding) => finding.ruleId === 'R03' && finding.entityId === 'CI-006',
      ),
    ).toBe(false);

    // Public output severity for EXCESS_PAYMENT is WARNING (see frozen manifest).
    expectDiagnostic(result.diagnostics, {
      code: 'EXCESS_PAYMENT',
      severity: 'WARNING',
      file: 'customer_transactions.csv',
      sourceRow: 15,
      recordId: 'C-006-REC-B',
      field: 'amount',
      affectedReferences: ['CI-006', 'CR-006-B'],
    });
  });

  it('quarantines cross-job customer references without changing CI-001', () => {
    const files = mutateSample((rows) => {
      rows.customerTransactions = appendRow(rows.customerTransactions, [
        'C-XJOB',
        'FF-002',
        'C002',
        'RECEIPT',
        'CR-XJOB',
        'CI-001',
        '2026-11-14',
        '',
        '10000',
        '',
      ]);
    });
    const result = runWith(files);

    expectDiagnostic(result.diagnostics, {
      code: 'CUSTOMER_MISMATCH',
      severity: 'ERROR',
      file: 'customer_transactions.csv',
      sourceRow: 29,
      recordId: 'C-BAD-REF',
      field: 'customer_id',
      affectedReferences: ['FF-004', 'CI-001'],
    });
    expectDiagnostic(result.diagnostics, {
      code: 'UNMATCHED_PAYMENT',
      severity: 'ERROR',
      file: 'customer_transactions.csv',
      sourceRow: 31,
      recordId: 'C-XJOB',
      field: 'related_invoice_ref',
    });

    const invoice = result.invoiceBalances.find((balance) => balance.documentRef === 'CI-001');
    expectPaisa(invoice?.paidPaisa, '20000000');
    expectPaisa(invoice?.outstandingPaisa, '3500000');
  });

  it('maps every due-status boundary against the analysis cutoff', () => {
    const result = runFrom(analyzeSample());
    const statuses = new Map(
      result.invoiceBalances.map((balance) => [balance.documentRef, balance]),
    );
    expect(statuses.get('CI-008-A')?.status).toBe('OVERDUE');
    expect(statuses.get('CI-008-A')?.dueDate).toBe('2026-11-28');
    expect(statuses.get('CI-008-B')?.status).toBe('DUE_TODAY');
    expect(statuses.get('CI-008-B')?.dueDate).toBe('2026-11-29');
    expect(statuses.get('CI-006')?.status).toBe('NOT_DUE');
    expect(statuses.get('CI-006')?.dueDate).toBe('2026-12-10');
    expect(statuses.get('CI-011')?.status).toBe('UNKNOWN_DUE_DATE');
    expect(statuses.get('CI-011')?.dueDate).toBeNull();
    expect(statuses.get('CI-002')?.status).toBe('SETTLED');
  });
});
