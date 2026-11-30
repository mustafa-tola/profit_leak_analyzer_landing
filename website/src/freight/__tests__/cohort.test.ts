import { describe, expect, it } from 'vitest';
import type { FreightRunResult } from '../index';
import { analyzeSample } from './support/fixtures';
import {
  COHORT_TOTALS,
  COMPARABLE_JOB_IDS,
  LITERAL_GROSS_PROFIT,
  literalTotals,
  recomputeVarianceTotals,
} from './support/cohort';

function sampleRun(): FreightRunResult {
  const outcome = analyzeSample();
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

describe('comparable cohort', () => {
  it('selects the nine literal comparable jobs and their exact gross profits', () => {
    const result = sampleRun();
    const comparableIds = result.jobs
      .filter((job) => job.comparable)
      .map((job) => job.jobId);
    expect(comparableIds).toEqual(COMPARABLE_JOB_IDS);

    for (const jobId of COMPARABLE_JOB_IDS) {
      const job = result.jobs.find((candidate) => candidate.jobId === jobId);
      expect(job?.expectedGrossProfitPaisa).toBe(
        LITERAL_GROSS_PROFIT[jobId]?.expectedPaisa,
      );
      expect(job?.recordedGrossProfitPaisa).toBe(
        LITERAL_GROSS_PROFIT[jobId]?.recordedPaisa,
      );
    }

    const totals = literalTotals();
    expect(totals).toEqual({
      expectedGrossProfitPaisa: COHORT_TOTALS.expectedGrossProfitPaisa,
      recordedGrossProfitPaisa: COHORT_TOTALS.recordedGrossProfitPaisa,
    });
    expect(result.dashboard.expectedGrossProfitComparablePaisa).toBe(
      COHORT_TOTALS.expectedGrossProfitPaisa,
    );
    expect(result.dashboard.recordedGrossProfitComparablePaisa).toBe(
      COHORT_TOTALS.recordedGrossProfitPaisa,
    );
    expect(result.dashboard.comparableJobCount).toBe(9);
  });

  it('recomputes the net, adverse and favourable variance totals with BigInt', () => {
    const result = sampleRun();
    const variance = recomputeVarianceTotals(result.jobs);
    expect(variance).toEqual({
      netVariancePaisa: COHORT_TOTALS.netVariancePaisa,
      grossAdverseVariancePaisa: COHORT_TOTALS.grossAdverseVariancePaisa,
      favourableVariancePaisa: COHORT_TOTALS.favourableVariancePaisa,
    });
    expect(variance.netVariancePaisa).toBe('-15000000');
    expect(variance.grossAdverseVariancePaisa).toBe('16000000');
    expect(variance.favourableVariancePaisa).toBe('1000000');
    expect(result.dashboard.netVarianceComparablePaisa).toBe(variance.netVariancePaisa);
    expect(result.dashboard.grossAdverseVarianceComparablePaisa).toBe(
      variance.grossAdverseVariancePaisa,
    );
    expect(result.dashboard.favourableVarianceComparablePaisa).toBe(
      variance.favourableVariancePaisa,
    );
  });
});
