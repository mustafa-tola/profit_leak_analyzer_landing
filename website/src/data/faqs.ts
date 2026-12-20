export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: 'Who is Marginovia for?',
    answer:
      'E-commerce sellers reconciling courier settlements and freight forwarders reviewing job margin and balances. Those are the two supported workflows today.',
  },
  {
    question: 'What files do I need?',
    answer:
      'The e-commerce workspace uses orders, shipments and settlements CSVs, with an optional allocations file. The freight preview uses a built-in fictional dataset and requires no upload.',
  },
  {
    question: 'How are discrepancies labelled?',
    answer:
      'A finding means expected and verified evidence do not align. It is provisional until reviewed, and is never presented as a confirmed financial loss.',
  },
  {
    question: 'How are amounts calculated?',
    answer:
      'Reconciliation uses deterministic rules and keeps amounts precise to the paisa. Metric definitions are shown with the sample report, and incomplete inputs are labelled.',
  },
  {
    question: 'How is business data handled?',
    answer:
      'E-commerce runs are stored for your signed-in account only. The freight preview stays in your browser.',
  },
  {
    question: 'How do I get access?',
    answer:
      'Access is invitation-only. Sign in is for existing accounts; new customers request a demo so workspace and volume can be confirmed before an invitation is issued.',
  },
];
