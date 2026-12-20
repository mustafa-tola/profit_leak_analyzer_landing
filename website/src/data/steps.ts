export type Step = {
  title: string;
  description: string;
  detail: string;
  artifactTitle: string;
  artifactLines: string[];
};

export const steps: Step[] = [
  {
    title: 'Upload',
    description: 'Add the CSV exports you already have. Required fields are validated before any calculation runs.',
    detail: 'E-commerce: orders, shipments, settlements. Freight preview: jobs and customer/supplier transactions.',
    artifactTitle: 'Accepted inputs',
    artifactLines: ['orders.csv', 'shipments.csv', 'settlements.csv'],
  },
  {
    title: 'Reconcile',
    description: 'Expected amounts are matched to recorded payments, costs and charges using deterministic rules.',
    detail: 'Precision is kept to the paisa. Incomplete or invalid inputs are labelled, never silently ignored.',
    artifactTitle: 'Matching output',
    artifactLines: ['Expected vs verified', 'Source row references', 'Quality status'],
  },
  {
    title: 'Review',
    description: 'Open exceptions, outstanding balances and margin differences with the evidence attached.',
    detail: 'Findings stay provisional until someone verifies them against statements and source records.',
    artifactTitle: 'Review queue',
    artifactLines: ['Overdue settlement', 'Payout variance', 'Unsupported surcharge'],
  },
];
