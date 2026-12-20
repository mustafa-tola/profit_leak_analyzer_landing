export type Principle = { title: string; description: string };

export const principles: Principle[] = [
  {
    title: 'Deterministic calculations',
    description: 'The same inputs and rules produce the same result. Amounts are kept precise to the paisa.',
  },
  {
    title: 'Source rows stay attached',
    description: 'Findings show references back to the uploaded rows used to raise them.',
  },
  {
    title: 'Provisional by default',
    description: 'Exceptions are prompts to investigate, not confirmed losses or recovery claims.',
  },
  {
    title: 'Scoped access',
    description: 'E-commerce runs are stored for the signed-in account. The freight preview stays in the browser.',
  },
];
