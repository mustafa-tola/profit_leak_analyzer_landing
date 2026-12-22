export type IndustryId = 'ecommerce' | 'freight';

export type IndustryStatus = 'available' | 'preview';

export type Industry = {
  id: IndustryId;
  name: string;
  shortName: string;
  status: IndustryStatus;
  statusLabel: string;
  summary: string;
  description: string;
  examples: string[];
  cta: string;
  href: string;
};

export const industries: Industry[] = [
  {
    id: 'ecommerce',
    name: 'E-commerce sellers',
    shortName: 'E-commerce',
    status: 'available',
    statusLabel: 'Available',
    summary: 'Settlement reconciliation',
    description:
      'Match orders and shipments to courier settlements. Review expected payments, recorded payments, outstanding balances, and items that need review.',
    examples: ['Order-to-settlement matching', 'Charges and return visibility', 'Outstanding and overdue payouts'],
    cta: 'View sample report',
    href: '/demo',
  },
  {
    id: 'freight',
    name: 'Freight forwarders',
    shortName: 'Freight forwarding',
    status: 'preview',
    statusLabel: 'Preview (sample data)',
    summary: 'Job margin and balance review',
    description:
      'Compare approved and recorded revenue and cost for each job. Review customer receivables and supplier payables. The freight preview uses a built-in sample dataset.',
    examples: ['Job-level margin differences', 'Customer and supplier balances', 'Source-backed findings'],
    cta: 'Open freight preview',
    href: '/app/freight',
  },
];

export const industriesIntro = {
  eyebrow: 'Two supported workflows',
  title: 'Built for your business',
  description:
    'E-commerce settlements and freight jobs use different records. Marginovia keeps the workflows separate so each result is easy to trace.',
};
