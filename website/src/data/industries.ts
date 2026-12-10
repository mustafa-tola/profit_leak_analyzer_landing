export type IndustryId = 'ecommerce' | 'freight';

export type IndustryStatus = 'available' | 'preview';

export type IndustryIconKey = 'ecommerce' | 'freight';

export type Industry = {
  id: IndustryId;
  name: string;
  shortName: string;
  model: 'B2C' | 'B2B';
  status: IndustryStatus;
  statusLabel: string;
  summary: string;
  description: string;
  examples: string[];
  cta: string;
  href: string;
  icon: IndustryIconKey;
};

export const industries: Industry[] = [
  {
    id: 'ecommerce',
    name: 'E-commerce sellers',
    shortName: 'E-commerce',
    model: 'B2C',
    status: 'available',
    statusLabel: 'Available now',
    summary: 'COD reconciliation and settlement intelligence',
    description:
      'Reconcile orders, shipments and courier settlements to see expected COD, verified payments, outstanding balances and the items that need a person to check.',
    examples: [
      'Order-to-settlement matching',
      'RTO and return-cost visibility',
      'Outstanding COD and overdue payouts',
    ],
    cta: 'Open e-commerce workspace',
    href: '/app',
    icon: 'ecommerce',
  },
  {
    id: 'freight',
    name: 'Freight forwarders',
    shortName: 'Freight forwarding',
    model: 'B2B',
    status: 'preview',
    statusLabel: 'Preview · sample data only',
    summary: 'Job profitability and transaction reconciliation',
    description:
      'Compare approved and recorded revenue and cost per job, track customer and supplier balances, and review exceptions with the rows behind them.',
    examples: [
      'Job-level margin and variance',
      'Customer and supplier balances',
      'Underbilling and duplicate-invoice checks',
    ],
    cta: 'Open freight preview',
    href: '/app/freight',
    icon: 'freight',
  },
];

export const industriesIntro = {
  eyebrow: 'One platform, two ways to start',
  title: 'Built for your business model',
  description:
    'Marginovia is industry-ready, not industry-locked. Start with e-commerce or freight forwarding today — the same evidence-first model extends to other transaction-heavy businesses.',
};

export const futureIndustries = ['Distribution', 'Logistics', 'Professional services'];
