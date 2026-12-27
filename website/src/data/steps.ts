export type Step = {
  title: string;
  description: string;
  detail: string;
};

export const steps: Step[] = [
  {
    title: 'Upload your files',
    description: 'Add the CSV files you already use. Marginovia checks them before it starts.',
    detail: 'E-commerce: orders, shipments, settlements. Freight: jobs and transactions.',
  },
  {
    title: 'Check the amounts',
    description: 'It compares what you expected with what was recorded, using the same rules every time.',
    detail: 'Missing or wrong rows are shown clearly.',
  },
  {
    title: 'Review the differences',
    description: 'See the items that do not match, the amount, and the original row.',
    detail: 'A flagged item needs review. It is not a confirmed loss.',
  },
];
