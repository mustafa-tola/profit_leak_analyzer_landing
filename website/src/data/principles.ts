export type Principle = { title: string; description: string };

export const principles: Principle[] = [
  {
    title: 'The same inputs give the same result',
    description: 'Calculations follow fixed rules. Amounts are kept to the paisa so you can rerun a file and get the same answer.',
  },
  {
    title: 'Every finding keeps its source row',
    description: 'When an amount does not match, the finding points back to the uploaded row it came from.',
  },
  {
    title: 'Findings are marked for review',
    description: 'A flagged item means the numbers do not line up. It stays provisional until someone checks the records.',
  },
  {
    title: 'Access is limited to the right account',
    description: 'E-commerce runs are stored for the signed-in account. The freight preview runs in your browser.',
  },
];
