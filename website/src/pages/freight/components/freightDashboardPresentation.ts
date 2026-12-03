import type {
  FindingCode,
  FreightDashboard,
  FreightFinding,
  FreightJobResult,
  FreightReliability,
  FreightRunResult,
  PaisaString,
} from '../../../freight/index';
import { FREIGHT_FINDING_LABELS, formatFreightPaisa } from '../freightFormat';

export type FindingMixCode = FindingCode | 'OTHER';

export interface FindingMixItem {
  code: FindingMixCode;
  label: string;
  count: number;
}

export type VarianceDirection = 'below' | 'above' | 'on';

export interface VarianceItem {
  jobId: string;
  amount: PaisaString;
  direction: VarianceDirection;
  widthPercent: number;
  provisional: boolean;
}

export interface VarianceView {
  items: readonly VarianceItem[];
  belowCount: number;
  comparableCount: number;
}

export interface CompletenessItem {
  id: 'revenue' | 'cost' | 'baseline';
  label: string;
  detail: string;
  attention: boolean;
}

export interface CompletenessView {
  completeJobs: number;
  jobCount: number;
  items: readonly CompletenessItem[];
}

export interface ComparisonValueView {
  amount: PaisaString;
  display: string;
  widthPercent: number;
  side: 'left' | 'right';
}

export interface ComparisonView {
  empty: boolean;
  title: string;
  expected: ComparisonValueView;
  recorded: ComparisonValueView;
  revenueDisplay: string;
  directCostDisplay: string;
  netVariancePaisa: PaisaString;
  grossAdverseVariancePaisa: PaisaString;
  favourableVariancePaisa: PaisaString;
}

function absolutePaisa(value: PaisaString): bigint {
  const amount = BigInt(value);
  return amount < 0n ? -amount : amount;
}

function barPercent(magnitude: bigint, maximum: bigint): number {
  if (maximum <= 0n || magnitude <= 0n) return 0;
  // Common zero-based absolute scale: full track represents the largest magnitude.
  return Number((magnitude * 10000n) / maximum) / 100;
}

function halfBarPercent(magnitude: bigint, maximum: bigint): number {
  if (maximum <= 0n || magnitude <= 0n) return 0;
  // Diverging scale: each side is half the track, symmetric around zero.
  return Number((magnitude * 10000n) / maximum) / 200;
}

function reliabilityAttention(
  jobs: readonly FreightJobResult[],
  field: keyof FreightReliability,
): number {
  return jobs.filter((job) => job.reliability[field] !== 'RELIABLE').length;
}

export function buildFindingMix(
  findings: readonly FreightFinding[],
): FindingMixItem[] {
  const counts = new Map<FindingCode, number>();
  for (const finding of findings) {
    counts.set(finding.code, (counts.get(finding.code) ?? 0) + 1);
  }

  return Object.entries(FREIGHT_FINDING_LABELS)
    .map(([code, label]) => ({
      code: code as FindingCode,
      label,
      count: counts.get(code as FindingCode) ?? 0,
    }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));
}

export function buildVarianceItems(
  result: FreightRunResult,
  limit = 6,
): VarianceView {
  const comparable = result.jobs.filter(
    (job) => job.comparable && job.signedVariancePaisa !== null,
  );
  const belowCount = comparable.filter(
    (job) => BigInt(job.signedVariancePaisa as PaisaString) < 0n,
  ).length;

  const withMagnitude = comparable.map((job) => {
    const signed = job.signedVariancePaisa as PaisaString;
    const direction: VarianceDirection =
      BigInt(signed) < 0n ? 'below' : BigInt(signed) > 0n ? 'above' : 'on';
    const rawAmount =
      direction === 'below'
        ? (job.adverseVariancePaisa ?? signed)
        : direction === 'above'
          ? (job.favourableVariancePaisa ?? signed)
          : signed;
    const magnitude = direction === 'on' ? 0n : absolutePaisa(rawAmount);
    return { job, direction, rawAmount, magnitude };
  });

  const maximum = withMagnitude.reduce(
    (current, item) => (item.magnitude > current ? item.magnitude : current),
    0n,
  );
  const items = withMagnitude
    .sort((left, right) =>
      right.magnitude === left.magnitude
        ? left.job.jobId.localeCompare(right.job.jobId)
        : right.magnitude > left.magnitude
          ? 1
          : -1,
    )
    .slice(0, limit)
    .map<VarianceItem>((item) => ({
      jobId: item.job.jobId,
      amount: item.rawAmount,
      direction: item.direction,
      widthPercent: halfBarPercent(item.magnitude, maximum),
      provisional: item.job.provisional,
    }));

  return {
    items,
    belowCount,
    comparableCount: result.dashboard.comparableJobCount,
  };
}

export function buildCompleteness(result: FreightRunResult): CompletenessView {
  const jobs = result.jobs;
  const completeJobs = jobs.filter((job) =>
    Object.values(job.reliability).every((value) => value === 'RELIABLE'),
  ).length;

  const row = (
    id: CompletenessItem['id'],
    label: string,
    count: number,
  ): CompletenessItem => ({
    id,
    label,
    detail:
      count === 0
        ? 'Complete'
        : `${count} ${count === 1 ? 'job needs' : 'jobs need'} attention`,
    attention: count > 0,
  });

  return {
    completeJobs,
    jobCount: jobs.length,
    items: [
      row('revenue', 'Revenue records', reliabilityAttention(jobs, 'revenue')),
      row('cost', 'Cost records', reliabilityAttention(jobs, 'cost')),
      row('baseline', 'Approved baselines', reliabilityAttention(jobs, 'baseline')),
    ],
  };
}

export function buildComparison(dashboard: FreightDashboard): ComparisonView {
  const expected = dashboard.expectedGrossProfitComparablePaisa;
  const recorded = dashboard.recordedGrossProfitComparablePaisa;
  const net = dashboard.netVarianceComparablePaisa;
  const expectedAmount = BigInt(expected);
  const recordedAmount = BigInt(recorded);
  const netAmount = BigInt(net);
  const maximum =
    absolutePaisa(expected) > absolutePaisa(recorded)
      ? absolutePaisa(expected)
      : absolutePaisa(recorded);

  const netMagnitude = absolutePaisa(net);
  const title =
    dashboard.comparableJobCount === 0
      ? 'No jobs can be compared in this analysis.'
      : netAmount < 0n
        ? `Recorded profit was ${formatFreightPaisa(netMagnitude.toString())} below the approved baseline`
        : netAmount > 0n
          ? `Recorded profit was ${formatFreightPaisa(netMagnitude.toString())} above the approved baseline`
          : 'Recorded profit matched the approved baseline';

  return {
    empty: dashboard.comparableJobCount === 0,
    title,
    expected: {
      amount: expected,
      display: formatFreightPaisa(expected),
      widthPercent: barPercent(absolutePaisa(expected), maximum),
      side: expectedAmount < 0n ? 'left' : 'right',
    },
    recorded: {
      amount: recorded,
      display: formatFreightPaisa(recorded),
      widthPercent: barPercent(absolutePaisa(recorded), maximum),
      side: recordedAmount < 0n ? 'left' : 'right',
    },
    revenueDisplay: formatFreightPaisa(dashboard.recordedRevenuePaisa),
    directCostDisplay: formatFreightPaisa(dashboard.recordedDirectCostPaisa),
    netVariancePaisa: dashboard.netVarianceComparablePaisa,
    grossAdverseVariancePaisa: dashboard.grossAdverseVarianceComparablePaisa,
    favourableVariancePaisa: dashboard.favourableVarianceComparablePaisa,
  };
}
