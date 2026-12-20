import { findings, settlementStatus } from './dashboard';

const pkr = (amount: number) => 'PKR ' + amount.toLocaleString('en-US');
const expected = settlementStatus.reduce((sum, row) => sum + row.amount, 0);
const settled = settlementStatus.find(row => row.label === 'Settled')!.amount;

export const reportTotals = {
  expected: pkr(expected),
  settled: pkr(settled),
  outstanding: pkr(expected - settled),
  provisional: pkr(findings.reduce((sum, row) => sum + row.amount, 0)),
};

/**
 * Figures below are copied from the freight fixture golden output and from the
 * e-commerce sample dashboard. They are synthetic demonstration values only.
 */
export const sampleReportNotice =
  'All figures on this page are synthetic sample data. Flagged discrepancies are provisional findings, not confirmed losses.';

export const ecommerceSettlementSample = [
  { label: 'Settled', amount: 'PKR 2,846,300', state: 'verified' as const },
  { label: 'Not yet due', amount: 'PKR 412,500', state: 'pending' as const },
  { label: 'Overdue', amount: 'PKR 168,900', state: 'provisional' as const },
  { label: 'Disputed', amount: 'PKR 38,240', state: 'provisional' as const },
  { label: 'Unmatched', amount: 'PKR 54,700', state: 'provisional' as const },
];

export const freightSample = {
  fixture: 'freight-demo-12-jobs',
  status: 'PARTIAL_DATA',
  jobs: 12,
  comparableJobs: 9,
  expectedGrossProfit: 'PKR 340,000',
  recordedGrossProfit: 'PKR 190,000',
  netVariance: '−PKR 150,000',
  receivables: 'PKR 250,000',
  payables: 'PKR 67,000',
  findingCount: 15,
};

export const sourceTraceSample = [
  { source: 'settlements.csv', rule: 'Settlement delay', reference: 'SAMPLE-SET-042', amount: 'PKR 16,830' },
  { source: 'orders.csv + settlements.csv', rule: 'Payout variance', reference: 'SAMPLE-ORD-204', amount: 'PKR 12,460' },
  { source: 'orders.csv + shipments.csv', rule: 'Unexpected return fee', reference: 'SAMPLE-SHP-331', amount: 'PKR 4,050' },
  { source: 'shipments.csv', rule: 'Unsupported surcharge', reference: 'SAMPLE-SHP-407', amount: 'PKR 4,900' },
];
