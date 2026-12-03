import { describe, expect, it } from 'vitest';
import type {
  FreightDashboard,
  FreightFinding,
  FreightJobResult,
  FreightRunResult,
} from '../../../freight/index';
import {
  buildComparison,
  buildCompleteness,
  buildFindingMix,
  buildVarianceItems,
} from '../components/freightDashboardPresentation';

function makeDashboard(overrides: Partial<FreightDashboard> = {}): FreightDashboard {
  return {
    jobCount: 2,
    comparableJobCount: 2,
    recordedRevenuePaisa: '200000',
    recordedDirectCostPaisa: '120000',
    recordedGrossProfitPaisa: '80000',
    expectedGrossProfitComparablePaisa: '100000',
    recordedGrossProfitComparablePaisa: '80000',
    netVarianceComparablePaisa: '-20000',
    grossAdverseVarianceComparablePaisa: '20000',
    favourableVarianceComparablePaisa: '0',
    receivablesPaisa: '5000',
    payablesPaisa: '3000',
    excessCustomerPaymentsPaisa: '0',
    excessSupplierPaymentsPaisa: '0',
    findingCount: 1,
    diagnosticCount: 0,
    ...overrides,
  };
}

function completeReliability(): FreightJobResult['reliability'] {
  return {
    revenue: 'RELIABLE',
    cost: 'RELIABLE',
    receivables: 'RELIABLE',
    payables: 'RELIABLE',
    baseline: 'RELIABLE',
  };
}

function makeJob(overrides: Partial<FreightJobResult> = {}): FreightJobResult {
  return {
    jobId: 'JOB-1',
    status: 'OPEN',
    expectedRevenuePaisa: '100000',
    expectedCostPaisa: '70000',
    expectedGrossProfitPaisa: '30000',
    recordedRevenuePaisa: '90000',
    recordedDirectCostPaisa: '60000',
    recordedGrossProfitPaisa: '30000',
    signedVariancePaisa: '-3000',
    adverseVariancePaisa: '3000',
    favourableVariancePaisa: null,
    grossMarginPercent: '33.33',
    receivablesPaisa: '0',
    payablesPaisa: '0',
    comparable: true,
    provisional: false,
    reliability: completeReliability(),
    ...overrides,
  };
}

function makeResult(overrides: Partial<FreightRunResult> = {}): FreightRunResult {
  return {
    status: 'COMPLETE',
    cutoff: '2026-11-29',
    schemaVersion: 'v1',
    ruleVersion: 'v1',
    rowCounts: {
      jobs: { accepted: 2, rejected: 0, duplicateSuppressed: 0, futureExcluded: 0 },
      customerTransactions: { accepted: 2, rejected: 0, duplicateSuppressed: 0, futureExcluded: 0 },
      supplierTransactions: { accepted: 2, rejected: 0, duplicateSuppressed: 0, futureExcluded: 0 },
    },
    dashboard: makeDashboard(),
    jobs: [],
    invoiceBalances: [],
    diagnostics: [],
    fingerprint: {
      algorithm: 'fnv1a64-over-sorted-canonical-rows-v1',
      value: 'fingerprint',
      sourceDataRowCount: 6,
    },
    findings: [],
    runId: 'run-1',
    analysisCutoff: '2026-11-29',
    sourceFiles: [],
    jobOrigins: [],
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
    exposurePaisa: '1000',
    dueStatus: null,
    severity: 'WARNING',
    status: 'CANDIDATE',
    provisional: false,
    nextAction: 'Check the billed amount.',
    explanation: 'Billed amount is below the approved amount.',
    evidence: [],
    ...overrides,
  };
}

describe('freightDashboardPresentation', () => {
  it('titles the comparison from net profit variance and uses a common zero-based scale', () => {
    const view = buildComparison(makeDashboard());
    expect(view.empty).toBe(false);
    expect(view.title).toBe('Recorded profit was PKR 200.00 below the approved baseline');
    expect(view.expected.display).toBe('PKR 1,000.00');
    expect(view.recorded.display).toBe('PKR 800.00');
    expect(view.expected.widthPercent).toBe(100);
    expect(view.recorded.widthPercent).toBe(80);
    expect(view.netVariancePaisa).toBe('-20000');
    expect(view.grossAdverseVariancePaisa).toBe('20000');
    expect(view.favourableVariancePaisa).toBe('0');
    expect(view.revenueDisplay).toBe('PKR 2,000.00');
    expect(view.directCostDisplay).toBe('PKR 1,200.00');
  });

  it('uses engine variance strings for favourable and matched comparisons', () => {
    const above = buildComparison(
      makeDashboard({
        netVarianceComparablePaisa: '20000',
        grossAdverseVarianceComparablePaisa: '0',
        favourableVarianceComparablePaisa: '20000',
      }),
    );
    expect(above.title).toBe('Recorded profit was PKR 200.00 above the approved baseline');

    const matched = buildComparison(makeDashboard({ netVarianceComparablePaisa: '0' }));
    expect(matched.title).toBe('Recorded profit matched the approved baseline');
  });

  it('does not claim a comparison when no jobs can be compared', () => {
    const view = buildComparison(makeDashboard({ comparableJobCount: 0 }));
    expect(view.empty).toBe(true);
    expect(view.title).toBe('No jobs can be compared in this analysis.');
  });

  it('shows all six finding categories individually with zero counts', () => {
    const findings = [
      makeFinding({ stableId: '1', code: 'UNDERBILLING' }),
      makeFinding({ stableId: '2', code: 'UNDERBILLING' }),
      makeFinding({ stableId: '3', code: 'NEGATIVE_JOB_MARGIN' }),
      makeFinding({ stableId: '4', code: 'OUTSTANDING_RECEIVABLE' }),
    ];

    expect(buildFindingMix(findings)).toEqual([
      { code: 'UNDERBILLING', label: 'Underbilling', count: 2 },
      { code: 'NEGATIVE_JOB_MARGIN', label: 'Negative job margin', count: 1 },
      { code: 'OUTSTANDING_RECEIVABLE', label: 'Unpaid customer invoices', count: 1 },
      { code: 'DUPLICATE_SUPPLIER_INVOICE', label: 'Duplicate supplier invoices', count: 0 },
      { code: 'EXCESS_SUPPLIER_COST', label: 'Excess supplier charges', count: 0 },
      { code: 'UNBILLED_REIMBURSEMENT', label: 'Unbilled reimbursements', count: 0 },
    ]);
  });

  it('orders variance by magnitude and excludes non-comparable jobs', () => {
    const result = makeResult({
      dashboard: makeDashboard({ comparableJobCount: 3 }),
      jobs: [
        makeJob({ jobId: 'JOB-BIG', signedVariancePaisa: '-3000', adverseVariancePaisa: '3000' }),
        makeJob({
          jobId: 'JOB-ABOVE',
          signedVariancePaisa: '1000',
          adverseVariancePaisa: null,
          favourableVariancePaisa: '1000',
        }),
        makeJob({
          jobId: 'JOB-NOT-COMPARABLE',
          comparable: false,
          signedVariancePaisa: null,
          adverseVariancePaisa: null,
        }),
        makeJob({
          jobId: 'JOB-SMALL',
          signedVariancePaisa: '-1000',
          adverseVariancePaisa: '1000',
          provisional: true,
        }),
      ],
    });

    const view = buildVarianceItems(result);
    expect(view.belowCount).toBe(2);
    expect(view.comparableCount).toBe(3);
    expect(view.items.map((item) => item.jobId)).toEqual([
      'JOB-BIG',
      'JOB-ABOVE',
      'JOB-SMALL',
    ]);
    expect(view.items[0]).toMatchObject({
      amount: '3000',
      direction: 'below',
      widthPercent: 50,
      provisional: false,
    });
    expect(view.items[1]).toMatchObject({
      jobId: 'JOB-ABOVE',
      direction: 'above',
      widthPercent: 16.665,
    });
    expect(view.items[2]).toMatchObject({
      jobId: 'JOB-SMALL',
      direction: 'below',
      widthPercent: 16.665,
      provisional: true,
    });
  });

  it('counts complete jobs and names only the record groups that need attention', () => {
    const result = makeResult({
      dashboard: makeDashboard({ jobCount: 2 }),
      jobs: [
        makeJob({ jobId: 'JOB-A' }),
        makeJob({
          jobId: 'JOB-B',
          reliability: { ...completeReliability(), revenue: 'PARTIAL' },
        }),
      ],
    });

    const view = buildCompleteness(result);
    expect(view.completeJobs).toBe(1);
    expect(view.jobCount).toBe(2);
    expect(view.items[0]).toEqual({
      id: 'revenue',
      label: 'Revenue records',
      detail: '1 job needs attention',
      attention: true,
    });
    expect(view.items[1].detail).toBe('Complete');
    expect(view.items[2].attention).toBe(false);
  });
});
