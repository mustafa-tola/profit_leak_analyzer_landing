export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: 'Which businesses is Marginovia for?',
    answer:
      'Marginovia is built for B2C and B2B businesses that reconcile large numbers of transactions. Today it supports e-commerce sellers working with COD couriers and freight forwarders tracking job profitability, customer receivables and supplier payables. The same evidence-first model is designed to extend to other transaction-heavy industries.',
  },
  {
    question: 'What files do I need to upload?',
    answer:
      'It depends on your workspace. E-commerce uses Orders, Shipments and Settlements CSV files, with an optional Allocations file for batch remittances. The freight preview uses the three fixed freight files: jobs, customer transactions and supplier transactions. Required fields are validated before any analysis runs.',
  },
  {
    question: 'How is the freight preview different?',
    answer:
      'The freight preview runs on a built-in fictional dataset and stays in your browser — no freight file is uploaded or stored on a server. It is a discovery preview, not a live freight connection, and it is clearly labelled as sample data throughout.',
  },
  {
    question: 'How is my business data handled?',
    answer:
      'The e-commerce workspace is authenticated and scoped to your business account. Uploaded data is processed to generate reconciliation results and an audit-friendly run history. Review your deployment’s data retention and access policies before using production data.',
  },
  {
    question: 'What counts as a discrepancy?',
    answer:
      'A discrepancy is flagged when expected amounts and verified evidence do not align — for example a partial settlement, an unexpected deduction, an underbilled job or an outstanding receivable. Findings are shown as provisional indicators to investigate, not as confirmed financial losses, until they are reviewed.',
  },
  {
    question: 'How accurate are the reports?',
    answer:
      'Marginovia uses deterministic reconciliation logic, preserves amounts precisely to the paisa, and labels run quality when inputs are incomplete or invalid. Each run surfaces evidence-backed exceptions so you can trace and verify outcomes.',
  },
  {
    question: 'Do I need to share portal logins or passwords?',
    answer:
      'No. Marginovia works from the CSV exports you already produce. You do not need to share courier, supplier or accounting portal passwords, or provide direct account access.',
  },
];
