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
    summary: 'COD settlement reconciliation',
    description:
      'Match orders and shipments to courier settlements. Review expected cash, verified payments, outstanding balances and exceptions in the e-commerce workspace.',
    examples: ['Order-to-settlement matching', 'Return and fee visibility', 'Outstanding and overdue payouts'],
    cta: 'Explore sample report',
    href: '/demo',
  },
  {
    id: 'freight',
    name: 'Freight forwarders',
    shortName: 'Freight forwarding',
    status: 'preview',
    statusLabel: 'Preview · sample data',
    summary: 'Job margin and balance review',
    description:
      'Compare approved and recorded revenue and cost per job, then review customer receivables and supplier payables. The freight workspace currently runs on a built-in fictional dataset.',
    examples: ['Job-level margin variance', 'Customer and supplier balances', 'Evidence-backed exceptions'],
    cta: 'Open freight preview',
    href: '/app/freight',
  },
];

export const industriesIntro = {
  eyebrow: 'Two supported workflows',
  title: 'Built for the way money moves',
  description:
    'E-commerce settlements and freight jobs have different data shapes. Marginovia keeps the workflows separate so each result is easy to trace.',
};
