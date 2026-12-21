export type Step = {
  title: string;
  description: string;
  detail: string;
  artifactTitle: string;
  artifactLines: string[];
};

export const steps: Step[] = [
  {
    title: 'Upload your records',
    description: 'Add the CSV exports you already use. Marginovia checks required columns before it calculates anything.',
    detail: 'E-commerce: orders, shipments, settlements. Freight: jobs, customer transactions, supplier transactions.',
    artifactTitle: 'Files',
    artifactLines: ['orders.csv', 'shipments.csv', 'settlements.csv'],
  },
  {
    title: 'Match amounts',
    description: 'The system compares expected amounts with recorded payments, charges, and costs using fixed rules.',
    detail: 'Amounts are kept to the paisa. Missing or invalid rows are shown clearly, not hidden.',
    artifactTitle: 'What is checked',
    artifactLines: ['Expected vs. recorded', 'Source row reference', 'Data quality status'],
  },
  {
    title: 'Review what needs attention',
    description: 'Open the items that do not match, see the amount involved, and go back to the source row.',
    detail: 'A flagged item is a prompt to review. It is not marked as a confirmed loss.',
    artifactTitle: 'Review list',
    artifactLines: ['Overdue settlement', 'Payment difference', 'Charge to confirm'],
  },
];
