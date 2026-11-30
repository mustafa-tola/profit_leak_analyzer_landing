import type { FreightJobResult } from '../../index';

export const COMPARABLE_JOB_IDS: readonly string[] = [
  'FF-001',
  'FF-002',
  'FF-003',
  'FF-004',
  'FF-005',
  'FF-006',
  'FF-007',
  'FF-008',
  'FF-010',
];

export interface LiteralGrossProfit {
  expectedPaisa: string;
  recordedPaisa: string;
}

export const LITERAL_GROSS_PROFIT: Readonly<Record<string, LiteralGrossProfit>> = {
  'FF-001': { expectedPaisa: '5000000', recordedPaisa: '1800000' },
  'FF-002': { expectedPaisa: '6000000', recordedPaisa: '6000000' },
  'FF-003': { expectedPaisa: '3000000', recordedPaisa: '-6000000' },
  'FF-004': { expectedPaisa: '3000000', recordedPaisa: '3000000' },
  'FF-005': { expectedPaisa: '4000000', recordedPaisa: '2200000' },
  'FF-006': { expectedPaisa: '3000000', recordedPaisa: '4000000' },
  'FF-007': { expectedPaisa: '2000000', recordedPaisa: '0' },
  'FF-008': { expectedPaisa: '3000000', recordedPaisa: '3000000' },
  'FF-010': { expectedPaisa: '5000000', recordedPaisa: '5000000' },
};

export const COHORT_TOTALS = {
  expectedGrossProfitPaisa: '34000000',
  recordedGrossProfitPaisa: '19000000',
  netVariancePaisa: '-15000000',
  grossAdverseVariancePaisa: '16000000',
  favourableVariancePaisa: '1000000',
} as const;

export interface LiteralTotals {
  expectedGrossProfitPaisa: string;
  recordedGrossProfitPaisa: string;
}

export function literalTotals(): LiteralTotals {
  let expected = 0n;
  let recorded = 0n;
  for (const jobId of COMPARABLE_JOB_IDS) {
    const value = LITERAL_GROSS_PROFIT[jobId];
    expected += BigInt(value.expectedPaisa);
    recorded += BigInt(value.recordedPaisa);
  }
  return {
    expectedGrossProfitPaisa: expected.toString(),
    recordedGrossProfitPaisa: recorded.toString(),
  };
}

export interface VarianceTotals {
  netVariancePaisa: string;
  grossAdverseVariancePaisa: string;
  favourableVariancePaisa: string;
}

export function recomputeVarianceTotals(jobs: readonly FreightJobResult[]): VarianceTotals {
  let net = 0n;
  let adverse = 0n;
  let favourable = 0n;
  for (const jobId of COMPARABLE_JOB_IDS) {
    const job = jobs.find((candidate) => candidate.jobId === jobId);
    if (job?.signedVariancePaisa === null || job?.signedVariancePaisa === undefined) {
      throw new Error(`Missing signed variance for ${jobId}`);
    }
    const variance = BigInt(job.signedVariancePaisa);
    net += variance;
    if (variance < 0n) adverse -= variance;
    else favourable += variance;
  }
  return {
    netVariancePaisa: net.toString(),
    grossAdverseVariancePaisa: adverse.toString(),
    favourableVariancePaisa: favourable.toString(),
  };
}
