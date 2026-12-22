export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: 'Who is Marginovia for?',
    answer:
      'E-commerce sellers who need to check courier settlements, and freight forwarders who need to review job margin and balances. Those are the two workflows supported today.',
  },
  {
    question: 'What files do I need?',
    answer:
      'For e-commerce: orders, shipments, and settlements CSV files. An allocations file is optional. The freight preview uses built-in sample data, so no upload is needed.',
  },
  {
    question: 'What does a flagged finding mean?',
    answer:
      'It means the expected amount and the recorded amount do not match. The finding stays marked for review until someone checks the source records. It is not shown as a confirmed loss.',
  },
  {
    question: 'How are amounts calculated?',
    answer:
      'Marginovia uses fixed reconciliation rules and keeps amounts to the paisa. When input data is missing or invalid, the report labels that clearly.',
  },
  {
    question: 'How is business data handled?',
    answer:
      'E-commerce runs are stored for the signed-in account that created them. The freight preview runs in your browser and uses sample data.',
  },
  {
    question: 'How do I get access?',
    answer:
      'New accounts are onboarded by invitation. You can review the sample report now, then request access so the workflow and volume can be confirmed.',
  },
];
