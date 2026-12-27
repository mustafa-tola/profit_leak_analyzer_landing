import type {
  FindingCode,
  FreightDashboard,
  FreightFinding,
  FreightJobResult,
  FreightReliability,
  FreightRunResult,
  PaisaString,
} from '../../../freight/index';
import type { MessageKey } from '../../../i18n/useTranslation';
import {
  FINDING_LABEL_KEYS,
  defaultFreightTranslate,
  formatFreightPaisa,
  freightFindingLabel,
  type Translate,
} from '../freightFormat';

const COMPLETENESS_LABEL_KEYS: Record<'revenue' | 'cost' | 'baseline', MessageKey> = {
  revenue: 'freight.dashboard.completeness.revenue',
  cost: 'freight.dashboard.completeness.cost',
  baseline: 'freight.dashboard.completeness.baseline',
};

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
  translate: Translate = defaultFreightTranslate,
): FindingMixItem[] {
  const counts = new Map<FindingCode, number>();
  for (const finding of findings) {
    counts.set(finding.code, (counts.get(finding.code) ?? 0) + 1);
  }

  return (Object.keys(FINDING_LABEL_KEYS) as FindingCode[])
    .map((code) => ({
      code,
      label: freightFindingLabel(code, translate),
      count: counts.get(code) ?? 0,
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

export function buildCompleteness(
  result: FreightRunResult,
  translate: Translate = defaultFreightTranslate,
): CompletenessView {
  const jobs = result.jobs;
  const completeJobs = jobs.filter((job) =>
    Object.values(job.reliability).every((value) => value === 'RELIABLE'),
  ).length;

  const row = (
    id: CompletenessItem['id'],
    labelKey: 'revenue' | 'cost' | 'baseline',
    count: number,
  ): CompletenessItem => ({
    id,
    label: translate(COMPLETENESS_LABEL_KEYS[labelKey]),
    detail:
      count === 0
        ? translate('freight.dashboard.completeness.complete')
        : translate(
            count === 1
              ? 'freight.dashboard.completeness.jobNeedsAttention'
              : 'freight.dashboard.completeness.jobsNeedAttention',
            { count },
          ),
    attention: count > 0,
  });

  return {
    completeJobs,
    jobCount: jobs.length,
    items: [
      row('revenue', 'revenue', reliabilityAttention(jobs, 'revenue')),
      row('cost', 'cost', reliabilityAttention(jobs, 'cost')),
      row('baseline', 'baseline', reliabilityAttention(jobs, 'baseline')),
    ],
  };
}

export function buildComparison(
  dashboard: FreightDashboard,
  translate: Translate = defaultFreightTranslate,
): ComparisonView {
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
      ? translate('freight.dashboard.comparison.emptyTitle')
      : netAmount < 0n
        ? translate('freight.dashboard.comparison.belowTitle', {
            amount: formatFreightPaisa(netMagnitude.toString()),
          })
        : netAmount > 0n
          ? translate('freight.dashboard.comparison.aboveTitle', {
              amount: formatFreightPaisa(netMagnitude.toString()),
            })
          : translate('freight.dashboard.comparison.matchedTitle');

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
