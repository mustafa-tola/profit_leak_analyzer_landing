import { createDiagnostic, type OrderedDiagnostic } from './diagnostics';
import { type TaintTracker } from './identity';
import { checkedAdd, checkedSubtract, marginPercentPaisa, serializePaisa } from './money';
import type { InvoiceSettlement } from './payments';
import type { ParsedJob } from './parseJobs';
import type {
  FreightDashboard,
  FreightJobResult,
  FreightJobStatus,
  ReliabilityValue,
} from './types';

export interface MetricsResult {
  jobs: FreightJobResult[];
  dashboard: FreightDashboard;
  diagnostics: OrderedDiagnostic[];
}

function addTo(map: Map<string, bigint>, key: string, value: bigint): void {
  map.set(key, checkedAdd(map.get(key) ?? 0n, value));
}

function arrayFrom(set: ReadonlySet<string> | undefined): string[] {
  return set === undefined ? [] : Array.from(set);
}

export function buildMetrics(
  jobs: readonly ParsedJob[],
  settlements: readonly InvoiceSettlement[],
  taint: TaintTracker,
): MetricsResult {
  const revenueByJob = new Map<string, bigint>();
  const costByJob = new Map<string, bigint>();
  const receivablesByJob = new Map<string, bigint>();
  const payablesByJob = new Map<string, bigint>();
  let excessCustomer = 0n;
  let excessSupplier = 0n;

  for (const settlement of settlements) {
    const invoice = settlement.invoice;
    if (invoice.kind === 'customer') {
      addTo(revenueByJob, invoice.jobId, invoice.amount);
      addTo(receivablesByJob, invoice.jobId, settlement.outstandingPaisa);
      excessCustomer = checkedAdd(excessCustomer, settlement.excessPaisa);
    } else {
      addTo(costByJob, invoice.jobId, invoice.amount);
      addTo(payablesByJob, invoice.jobId, settlement.outstandingPaisa);
      excessSupplier = checkedAdd(excessSupplier, settlement.excessPaisa);
    }
  }

  const results: FreightJobResult[] = [];
  const diagnostics: OrderedDiagnostic[] = [];

  let recordedRevenue = 0n;
  let recordedCost = 0n;
  let recordedGrossProfit = 0n;
  let expectedGrossProfitComparable = 0n;
  let recordedGrossProfitComparable = 0n;
  let netVarianceComparable = 0n;
  let grossAdverseVarianceComparable = 0n;
  let favourableVarianceComparable = 0n;
  let receivables = 0n;
  let payables = 0n;
  let comparableJobCount = 0;

  for (const job of jobs) {
    const revenue = revenueByJob.get(job.jobId) ?? 0n;
    const cost = costByJob.get(job.jobId) ?? 0n;
    const grossProfit = checkedSubtract(revenue, cost);
    const baselineUnknown = job.expectedRevenue === null || job.expectedCost === null;
    const expectedGrossProfit = baselineUnknown
      ? null
      : checkedSubtract(job.expectedRevenue ?? 0n, job.expectedCost ?? 0n);

    const revenueReliability: ReliabilityValue =
      job.revenueComplete && !taint.revenueJobs.has(job.jobId) ? 'RELIABLE' : 'PARTIAL';
    const costReliability: ReliabilityValue =
      job.costComplete && !taint.costJobs.has(job.jobId) ? 'RELIABLE' : 'PARTIAL';
    const receivablesReliability: ReliabilityValue =
      job.revenueComplete && !taint.receivablesJobs.has(job.jobId) ? 'RELIABLE' : 'PARTIAL';
    const payablesReliability: ReliabilityValue =
      job.costComplete && !taint.payablesJobs.has(job.jobId) ? 'RELIABLE' : 'PARTIAL';
    const baselineReliability: ReliabilityValue = baselineUnknown ? 'UNKNOWN' : 'RELIABLE';

    const reliability = {
      revenue: revenueReliability,
      cost: costReliability,
      receivables: receivablesReliability,
      payables: payablesReliability,
      baseline: baselineReliability,
    };

    const comparable =
      baselineReliability === 'RELIABLE' &&
      revenueReliability === 'RELIABLE' &&
      costReliability === 'RELIABLE';

    let signedVariance: bigint | null = null;
    let adverseVariance: bigint | null = null;
    let favourableVariance: bigint | null = null;
    if (comparable && expectedGrossProfit !== null) {
      signedVariance = checkedSubtract(grossProfit, expectedGrossProfit);
      adverseVariance = signedVariance < 0n ? -signedVariance : 0n;
      favourableVariance = signedVariance > 0n ? signedVariance : 0n;
    }

    const provisional =
      !comparable ||
      reliability.revenue !== 'RELIABLE' ||
      reliability.cost !== 'RELIABLE' ||
      reliability.receivables !== 'RELIABLE' ||
      reliability.payables !== 'RELIABLE' ||
      reliability.baseline !== 'RELIABLE';

    const jobReceivables = receivablesByJob.get(job.jobId) ?? 0n;
    const jobPayables = payablesByJob.get(job.jobId) ?? 0n;

    results.push({
      jobId: job.jobId,
      status: job.status as FreightJobStatus,
      expectedRevenuePaisa: job.expectedRevenue === null ? null : serializePaisa(job.expectedRevenue),
      expectedCostPaisa: job.expectedCost === null ? null : serializePaisa(job.expectedCost),
      expectedGrossProfitPaisa:
        expectedGrossProfit === null ? null : serializePaisa(expectedGrossProfit),
      recordedRevenuePaisa: serializePaisa(revenue),
      recordedDirectCostPaisa: serializePaisa(cost),
      recordedGrossProfitPaisa: serializePaisa(grossProfit),
      signedVariancePaisa: signedVariance === null ? null : serializePaisa(signedVariance),
      adverseVariancePaisa: adverseVariance === null ? null : serializePaisa(adverseVariance),
      favourableVariancePaisa:
        favourableVariance === null ? null : serializePaisa(favourableVariance),
      grossMarginPercent: marginPercentPaisa(grossProfit, revenue),
      receivablesPaisa: serializePaisa(jobReceivables),
      payablesPaisa: serializePaisa(jobPayables),
      comparable,
      provisional,
      reliability,
    });

    if (baselineUnknown) {
      const bothBlank = job.expectedRevenue === null && job.expectedCost === null;
      diagnostics.push(
        createDiagnostic({
          code: 'UNKNOWN_BASELINE',
          file: 'jobs.csv',
          sourceRow: job.sourceRow,
          jobId: job.jobId,
          field: null,
          message: bothBlank
            ? 'Expected revenue and expected cost are blank; baseline-based comparisons are unavailable.'
            : 'An expected baseline is blank; baseline-based comparisons are unavailable.',
          affectedReferences: [job.jobId],
          group: 'unknownBaseline',
        }),
      );
    }

    if (!job.revenueComplete) {
      diagnostics.push(
        createDiagnostic({
          code: 'INCOMPLETE_COVERAGE',
          file: 'jobs.csv',
          sourceRow: job.sourceRow,
          jobId: job.jobId,
          field: 'revenue_complete',
          message: 'Revenue coverage is declared incomplete; profit findings for this job are provisional.',
          affectedReferences: [job.jobId],
          group: 'declaredCoverage',
        }),
      );
    }
    if (!job.costComplete) {
      diagnostics.push(
        createDiagnostic({
          code: 'INCOMPLETE_COVERAGE',
          file: 'jobs.csv',
          sourceRow: job.sourceRow,
          jobId: job.jobId,
          field: 'cost_complete',
          message: 'Cost coverage is declared incomplete; profit findings for this job are provisional.',
          affectedReferences: [job.jobId],
          group: 'declaredCoverage',
        }),
      );
    }

    const customerRefs = arrayFrom(taint.customerInvoiceRefs.get(job.jobId));
    const supplierRefs = arrayFrom(taint.supplierInvoiceRefs.get(job.jobId));
    if (customerRefs.length > 0 || supplierRefs.length > 0) {
      const references = Array.from(new Set([job.jobId, ...customerRefs, ...supplierRefs]));
      let field: string | null;
      let message: string;
      if (customerRefs.length > 0 && supplierRefs.length > 0) {
        field = null;
        message =
          'Customer and supplier invoice candidates are quarantined, leaving recorded revenue and cost coverage partial.';
      } else if (customerRefs.length > 0) {
        field = 'revenue_complete';
        message = 'Customer invoice candidates are quarantined, leaving recorded revenue coverage partial.';
      } else {
        field = 'cost_complete';
        message = 'Supplier invoice candidates are quarantined, leaving recorded cost coverage partial.';
      }
      diagnostics.push(
        createDiagnostic({
          code: 'INCOMPLETE_COVERAGE',
          file: 'jobs.csv',
          sourceRow: job.sourceRow,
          jobId: job.jobId,
          field,
          message,
          affectedReferences: references,
          group: 'quarantineCoverage',
        }),
      );
    }

    recordedRevenue = checkedAdd(recordedRevenue, revenue);
    recordedCost = checkedAdd(recordedCost, cost);
    recordedGrossProfit = checkedAdd(recordedGrossProfit, grossProfit);
    receivables = checkedAdd(receivables, jobReceivables);
    payables = checkedAdd(payables, jobPayables);

    if (comparable && expectedGrossProfit !== null && signedVariance !== null) {
      comparableJobCount += 1;
      expectedGrossProfitComparable = checkedAdd(expectedGrossProfitComparable, expectedGrossProfit);
      recordedGrossProfitComparable = checkedAdd(recordedGrossProfitComparable, grossProfit);
      netVarianceComparable = checkedAdd(netVarianceComparable, signedVariance);
      grossAdverseVarianceComparable = checkedAdd(
        grossAdverseVarianceComparable,
        adverseVariance ?? 0n,
      );
      favourableVarianceComparable = checkedAdd(
        favourableVarianceComparable,
        favourableVariance ?? 0n,
      );
    }
  }

  const dashboard: FreightDashboard = {
    jobCount: results.length,
    comparableJobCount,
    recordedRevenuePaisa: serializePaisa(recordedRevenue),
    recordedDirectCostPaisa: serializePaisa(recordedCost),
    recordedGrossProfitPaisa: serializePaisa(recordedGrossProfit),
    expectedGrossProfitComparablePaisa: serializePaisa(expectedGrossProfitComparable),
    recordedGrossProfitComparablePaisa: serializePaisa(recordedGrossProfitComparable),
    netVarianceComparablePaisa: serializePaisa(netVarianceComparable),
    grossAdverseVarianceComparablePaisa: serializePaisa(grossAdverseVarianceComparable),
    favourableVarianceComparablePaisa: serializePaisa(favourableVarianceComparable),
    receivablesPaisa: serializePaisa(receivables),
    payablesPaisa: serializePaisa(payables),
    excessCustomerPaymentsPaisa: serializePaisa(excessCustomer),
    excessSupplierPaymentsPaisa: serializePaisa(excessSupplier),
    findingCount: 0,
    diagnosticCount: 0,
  };

  return { jobs: results, dashboard, diagnostics };
}
