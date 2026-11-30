import { describe, expect, it } from 'vitest';
import {
  analyzeFreight,
  buildFreightExports,
  type FreightRunResult,
  type RuleId,
} from '../index';
import {
  analyzeSample,
  readExpectedManifest,
  sampleFiles,
  SAMPLE_CUTOFF,
} from './support/fixtures';
import { mutateSample, replaceCell } from './support/csv';
import {
  assertExactKeys,
  deepFreeze,
  expectFilesUnchanged,
  expectFindingsInOrder,
  expectPaisa,
  snapshotFiles,
} from './support/invariants';

function runFrom(outcome: ReturnType<typeof analyzeSample>): FreightRunResult {
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

function runWith(files: Parameters<typeof analyzeFreight>[0]['files']): FreightRunResult {
  const outcome = analyzeFreight({ cutoff: SAMPLE_CUTOFF, files });
  if (outcome.status === 'BLOCKED') throw new Error('mutated fixture unexpectedly blocked');
  return outcome;
}

function exposures(
  result: FreightRunResult,
  ruleId: RuleId,
): Map<string, string | null> {
  return new Map(
    result.findings
      .filter((finding) => finding.ruleId === ruleId)
      .map((finding) => [finding.jobId, finding.exposurePaisa]),
  );
}

describe('freight finding rules', () => {
  it('R01 flags only underbilled jobs', () => {
    const result = runFrom(analyzeSample());
    const found = exposures(result, 'R01');
    expect([...found.entries()]).toEqual([
      ['FF-001', '1500000'],
      ['FF-003', '3000000'],
      ['FF-007', '2000000'],
    ]);
    for (const jobId of ['FF-002', 'FF-004', 'FF-005', 'FF-006', 'FF-011', 'FF-012']) {
      expect(found.has(jobId), `R01 should not fire for ${jobId}`).toBe(false);
    }
  });

  it('R02 flags excess supplier cost and marks FF-012 provisional', () => {
    const result = runFrom(analyzeSample());
    const found = exposures(result, 'R02');
    expect([...found.entries()]).toEqual([
      ['FF-001', '1700000'],
      ['FF-003', '6000000'],
      ['FF-005', '1800000'],
      ['FF-012', '1000000'],
    ]);
    for (const jobId of ['FF-002', 'FF-004', 'FF-009', 'FF-011']) {
      expect(found.has(jobId), `R02 should not fire for ${jobId}`).toBe(false);
    }

    const provisional = result.findings.find(
      (finding) => finding.ruleId === 'R02' && finding.jobId === 'FF-012',
    );
    expect(provisional?.provisional).toBe(true);
    expect(provisional?.nextAction).toBe(
      'Treat this as provisional until the remaining supplier costs are supplied; then verify charges.',
    );
    expect(provisional?.explanation.endsWith(' The remaining costs have not been supplied.')).toBe(
      true,
    );
  });

  it('R03 covers only unpaid customer invoices with their due status', () => {
    const result = runFrom(analyzeSample());
    const actual = result.findings
      .filter((finding) => finding.ruleId === 'R03')
      .map((finding) => [finding.entityId, finding.exposurePaisa, finding.dueStatus]);
    expect(actual).toEqual([
      ['CI-001', '3500000', 'OVERDUE'],
      ['CI-006', '3000000', 'NOT_DUE'],
      ['CI-008-A', '6000000', 'OVERDUE'],
      ['CI-008-B', '5000000', 'DUE_TODAY'],
      ['CI-011', '7500000', 'UNKNOWN_DUE_DATE'],
    ]);
    const settledRefs = result.invoiceBalances
      .filter((balance) => balance.status === 'SETTLED')
      .map((balance) => balance.documentRef);
    for (const ref of settledRefs) {
      expect(actual.some((entry) => entry[0] === ref)).toBe(false);
    }
  });

  it('R04 disappears when the approved recovery is fully billed', () => {
    const result = runFrom(analyzeSample());
    const r04 = result.findings.filter((finding) => finding.ruleId === 'R04');
    expect(r04).toHaveLength(1);
    expect(r04[0]?.jobId).toBe('FF-007');
    expect(r04[0]?.entityId).toBe('REC-007');
    expectPaisa(r04[0]?.exposurePaisa, '2000000');

    const files = mutateSample((rows) => {
      rows.customerTransactions = replaceCell(
        rows.customerTransactions,
        'customerTransactions',
        17,
        'amount',
        '30000',
      );
    });
    const mutated = runWith(files);
    expect(mutated.findings.some((finding) => finding.ruleId === 'R04')).toBe(false);
  });

  it('R05 reports ambiguous candidate pairs, never an exact duplicate row', () => {
    const files = mutateSample((rows) => {
      rows.supplierTransactions = replaceCell(
        rows.supplierTransactions,
        'supplierTransactions',
        22,
        'amount',
        '41000',
      );
    });
    const result = runWith(files);
    const r05 = result.findings.filter((finding) => finding.ruleId === 'R05');
    expect(r05).toHaveLength(1);
    expect(r05[0]?.jobId).toBe('FF-009');
    expect(r05[0]?.entityId).toBe('SI-009-DUP');
    expect(r05[0]?.exposurePaisa).toBeNull();
    expect(r05[0]?.severity).toBe('ERROR');
    expect(r05[0]?.evidence.map((entry) => entry.sourceRow)).toEqual([40, 41]);
  });

  it('R06 fires only for jobs with a negative recorded margin', () => {
    const result = runFrom(analyzeSample());
    const found = exposures(result, 'R06');
    expect([...found.entries()]).toEqual([['FF-003', '6000000']]);
    for (const jobId of ['FF-002', 'FF-004', 'FF-010']) {
      expect(found.has(jobId), `R06 should not fire for ${jobId}`).toBe(false);
    }
    for (const job of result.jobs) {
      if (BigInt(job.recordedGrossProfitPaisa) >= 0n) {
        expect(found.has(job.jobId)).toBe(false);
      }
    }
  });

  it('lets R01 and R04 overlap without leaking a result key', () => {
    const result = runFrom(analyzeSample());
    const ff007 = result.findings.filter((finding) => finding.jobId === 'FF-007');
    expect(ff007.map((finding) => finding.ruleId)).toEqual(['R01', 'R04']);
    for (const finding of ff007) expectPaisa(finding.exposurePaisa, '2000000');

    assertExactKeys(result, [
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
    ]);
    const keys = [...Object.keys(result), ...Object.keys(result.dashboard)].join(' ').toLowerCase();
    expect(keys).not.toMatch(/confirmed|loss|leak/);
  });

  it('records candidates only and never mutates inputs, results or exports', () => {
    const manifest = readExpectedManifest();
    const inputFiles = sampleFiles();
    const snapshot = snapshotFiles(inputFiles);
    const result = runFrom(analyzeFreight({ cutoff: SAMPLE_CUTOFF, files: inputFiles }));
    const frozen = deepFreeze(runFrom(analyzeSample()));

    expect(result.findings.every((finding) => finding.status === 'CANDIDATE')).toBe(true);
    expect(result.findings.map((finding) => finding.nextAction)).toEqual(
      manifest.findings.map((finding) => finding.nextAction),
    );
    expectFindingsInOrder(
      result.findings,
      manifest.findings.map((finding) => [finding.ruleId, finding.jobId, finding.entityId]),
    );

    const before = buildFreightExports(result).map((entry) => entry.csv);
    const after = buildFreightExports(frozen).map((entry) => entry.csv);
    expect(after).toEqual(before);

    expectFilesUnchanged(inputFiles, snapshot);
  });
});
