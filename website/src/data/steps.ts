export type StepIcon = 'upload' | 'analyze' | 'identify' | 'download';

export type Step = {
  icon: StepIcon;
  title: string;
  description: string;
};

export const steps: Step[] = [
  {
    icon: 'upload',
    title: 'Upload your exports',
    description:
      'Add the files you already export: orders, shipments and settlements for e-commerce, or jobs and transactions for freight.',
  },
  {
    icon: 'analyze',
    title: 'Validate and reconcile',
    description:
      'Marginovia checks required fields, matches records, and computes expected versus verified outcomes.',
  },
  {
    icon: 'identify',
    title: 'Review exceptions',
    description:
      'See outstanding balances and evidence-backed exceptions flagged for investigation, with clear quality labels.',
  },
  {
    icon: 'download',
    title: 'Track run history',
    description:
      'Reopen previous runs to compare results, follow up on findings and keep an audit-friendly trail.',
  },
];
