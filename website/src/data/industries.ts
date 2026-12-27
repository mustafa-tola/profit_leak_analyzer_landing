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
    summary: 'Courier payment check',
    description:
      'Match orders and shipments to courier payments. See what was paid, what is missing, and which charges need a look.',
    examples: ['Match orders to payments', 'See charges and returns', 'See unpaid and late payouts'],
    cta: 'View sample report',
    href: '/demo',
  },
  {
    id: 'freight',
    name: 'Freight forwarders',
    shortName: 'Freight forwarding',
    status: 'preview',
    statusLabel: 'Preview (sample data)',
    summary: 'Job profit and balance check',
    description:
      'Compare expected and recorded money for each job. See customer and supplier balances. The preview uses sample data.',
    examples: ['Profit difference by job', 'Customer and supplier balances', 'Each finding links to a source row'],
    cta: 'Open freight preview',
    href: '/app/freight',
  },
];

export const industriesIntro = {
  eyebrow: 'Two supported workflows',
  title: 'Built for your business',
  description:
    'E-commerce and freight use different records. Marginovia keeps them separate so results are easy to follow.',
};
