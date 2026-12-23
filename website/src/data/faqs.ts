export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: 'Who is Marginovia for?',
    answer:
      'E-commerce sellers who check courier payments, and freight forwarders who check job profit and balances.',
  },
  {
    question: 'What files do I need?',
    answer:
      'For e-commerce: orders, shipments, and settlements CSV files. The freight preview uses sample data, so no upload is needed.',
  },
  {
    question: 'What does a flagged item mean?',
    answer:
      'It means the expected amount and the recorded amount do not match. Check the original record before taking action. It is not a confirmed loss.',
  },
  {
    question: 'How do I get access?',
    answer:
      'New accounts are by invitation. View the sample report, then request access so we can confirm your volume.',
  },
];
