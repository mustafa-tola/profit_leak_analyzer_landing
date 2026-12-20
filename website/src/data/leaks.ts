export type LeakIcon = 'rto' | 'deductions' | 'settlement' | 'payout';

export type LeakAudience = 'B2C' | 'B2B' | 'B2B & B2C';

export type Leak = {
  icon: LeakIcon;
  audience: LeakAudience;
  title: string;
  problem: string;
  sampleValue: string;
  sampleCaption: string;
  detection: string;
};

export const leaks: Leak[] = [
  {
    icon: 'rto',
    audience: 'B2C',
    title: 'Returns that erase the margin',
    problem:
      'Refused and returned parcels add forward, return and handling costs without revenue. Without reconciliation, the true impact stays hidden across couriers and cities.',
    sampleValue: '19.2%',
    sampleCaption: 'RTO rate · sample cohort',
    detection:
      'Track RTO and outcome patterns from shipment data so returns and unresolved parcels are visible with context.',
  },
  {
    icon: 'deductions',
    audience: 'B2B & B2C',
    title: 'Charges you did not agree to',
    problem:
      'Weight adjustments, surcharges and supplier invoices can reduce net margin in ways that are hard to spot in raw exports.',
    sampleValue: 'PKR 4,050',
    sampleCaption: 'Fee variance · sample',
    detection:
      'Compare expected and recorded charges against evidence to surface deduction and overbilling differences for review.',
  },
  {
    icon: 'settlement',
    audience: 'B2B & B2C',
    title: 'Cash that arrives late or short',
    problem:
      'Payments may arrive late, partially or in batches, making cash flow and outstanding balances difficult to track manually.',
    sampleValue: 'PKR 168,900',
    sampleCaption: 'Outstanding balance · sample',
    detection:
      'Measure expected versus verified payments and outstanding balances per run, with clear coverage and quality signals.',
  },
  {
    icon: 'payout',
    audience: 'B2B',
    title: 'Jobs that quietly lose money',
    problem:
      'A job can look profitable on the quote and still lose money once recorded costs and approved recovery are applied.',
    sampleValue: 'PKR 12,460',
    sampleCaption: 'Payout variance · provisional sample',
    detection:
      'Compare approved versus recorded revenue and cost, and flag negative-margin jobs with the rows behind them.',
  },
];
