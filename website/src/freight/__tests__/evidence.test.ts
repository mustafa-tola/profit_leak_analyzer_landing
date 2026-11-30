import { describe, expect, it } from 'vitest';
import type { FreightFindingEvidence, FreightRunResult, RuleId } from '../index';
import { analyzeSample } from './support/fixtures';

type EvidenceTuple = readonly [
  string,
  number,
  string,
  string,
  string,
];

function sampleRun(): FreightRunResult {
  const outcome = analyzeSample();
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

function evidenceFor(
  result: FreightRunResult,
  ruleId: RuleId,
  jobId: string,
): readonly FreightFindingEvidence[] {
  const finding = result.findings.find(
    (candidate) => candidate.ruleId === ruleId && candidate.jobId === jobId,
  );
  if (finding === undefined) throw new Error(`missing ${ruleId} finding for ${jobId}`);
  return finding.evidence;
}

function tuples(
  evidence: readonly FreightFindingEvidence[],
): EvidenceTuple[] {
  return evidence.map((entry) => [
    entry.file,
    entry.sourceRow,
    entry.recordId,
    entry.reference,
    entry.amountPaisa,
  ]);
}

describe('finding evidence provenance', () => {
  it('cites the job row and customer invoice for FF-001 R01', () => {
    expect(tuples(evidenceFor(sampleRun(), 'R01', 'FF-001'))).toEqual([
      ['jobs.csv', 2, 'FF-001', 'FF-001', '25000000'],
      ['customer_transactions.csv', 2, 'C-001-INV', 'CI-001', '23500000'],
    ]);
  });

  it('cites the job baseline and all five supplier invoices for FF-001 R02', () => {
    expect(tuples(evidenceFor(sampleRun(), 'R02', 'FF-001'))).toEqual([
      ['jobs.csv', 2, 'FF-001', 'FF-001', '20000000'],
      ['supplier_transactions.csv', 2, 'S-001-A', 'SI-001-A', '15500000'],
      ['supplier_transactions.csv', 3, 'S-001-B', 'SI-001-B', '2500000'],
      ['supplier_transactions.csv', 4, 'S-001-C', 'SI-001-C', '1500000'],
      ['supplier_transactions.csv', 5, 'S-001-D', 'SI-001-D', '1000000'],
      ['supplier_transactions.csv', 6, 'S-001-E', 'SI-001-E', '1200000'],
    ]);
  });

  it('orders R04 reimbursement evidence from supplier recovery to customer billing', () => {
    expect(tuples(evidenceFor(sampleRun(), 'R04', 'FF-007'))).toEqual([
      ['supplier_transactions.csv', 32, 'S-007-B', 'SI-007-B', '3000000'],
      ['customer_transactions.csv', 17, 'C-007-INV-B', 'CI-007-B', '1000000'],
    ]);
  });

  it('cites both ambiguity groups, FF-003 loss rows and source provenance', () => {
    const result = sampleRun();
    expect(tuples(evidenceFor(result, 'R05', 'FF-009'))).toEqual([
      ['supplier_transactions.csv', 40, 'S-009-DUP-A', 'SI-009-DUP', '5000000'],
      ['supplier_transactions.csv', 41, 'S-009-DUP-B', 'SI-009-DUP', '6000000'],
    ]);
    expect(tuples(evidenceFor(result, 'R06', 'FF-003'))).toEqual([
      ['customer_transactions.csv', 6, 'C-003-INV', 'CI-003', '9000000'],
      ['supplier_transactions.csv', 14, 'S-003-A', 'SI-003-A', '10000000'],
      ['supplier_transactions.csv', 15, 'S-003-B', 'SI-003-B', '5000000'],
    ]);
    expect(result.sourceFiles.map((file) => file.fileName)).toEqual([
      'jobs.csv',
      'customer_transactions.csv',
      'supplier_transactions.csv',
    ]);
    const origin = result.jobOrigins.find((entry) => entry.jobId === 'FF-011');
    expect(origin?.origin).toBe('=Istanbul');
    expect(origin?.file).toBe('jobs.csv');
    expect(origin?.sourceRow).toBe(12);
  });
});
