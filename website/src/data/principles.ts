export type Principle = { title: string; description: string };

export const principles: Principle[] = [
  {
    title: 'Same files, same result',
    description: 'The same rules run every time. You can upload the same file again and get the same answer.',
  },
  {
    title: 'Every difference shows its source row',
    description: 'When an amount does not match, you can see the original row it came from.',
  },
  {
    title: 'Flagged means “needs review”',
    description: 'A flagged item means the numbers do not match yet. Check your records before taking action.',
  },
];
