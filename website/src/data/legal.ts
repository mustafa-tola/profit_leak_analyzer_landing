export type LegalSection = {id: string;heading: string;paragraphs: string[];bullets?: string[];};

export type LegalDocument = {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
};

export const privacyPolicy: LegalDocument = {
  title: 'Privacy Policy',
  lastUpdated: 'October 25, 2026',
  intro:
  'This policy describes how this prototype of Marginovia handles information. The public site presents marketing content, a sample dashboard and an in-browser freight preview. A separate e-commerce workspace uses sign-in and accepts uploaded files; the freight preview does not. This policy must be replaced before any commercial service is launched.',
  sections: [
  {
    id: 'scope',
    heading: 'Scope of this prototype',
    paragraphs: [
    'Marginovia is a demonstration of a proposed financial reconciliation product for B2B and B2C businesses. The public pages, sample dashboard and freight preview are for presentation and evaluation. The e-commerce workspace accepts uploaded files and stores reconciliation runs against your signed-in account.']

  },
  {
    id: 'information-we-collect',
    heading: 'Information we collect',
    paragraphs: [
    'The e-commerce workspace uses sign-in, and uploaded reconciliation files and the runs produced from them are stored against your account. The freight preview stays in your browser and does not upload files.'],
    bullets: [
    'E-commerce workspace — uploaded CSVs and generated runs are stored so you can reopen and export them. Access is scoped to your signed-in business account.',
    'Freight preview — the sample dataset is loaded in your browser only. No freight file is uploaded, transmitted or stored.',
    'Demo form — the email address, transaction volume and plan you enter are held only in your browser’s memory to demonstrate validation. They are not sent to a server or shared.',
    'No analytics or advertising — the site does not use analytics, tracking pixels, advertising cookies or similar technologies.']

  },
  {
    id: 'third-party',
    heading: 'Third-party request',
    paragraphs: [
    'The site loads the Inter typeface from Google Fonts. That request may share standard technical information, such as your IP address and browser type, with Google. No other third-party service is used to process demo form entries.']

  },
  {
    id: 'how-we-use',
    heading: 'How information is used',
    paragraphs: [
    'Demo form information is used only in the browser to show required-field and email-format validation. E-commerce uploads are used only to generate your reconciliation runs and exports. Neither is used to train any model.']

  },
  {
    id: 'sample-data',
    heading: 'Sample data',
    paragraphs: [
    'Dashboard figures, findings and reports shown on the public pages are fictional sample data. The freight preview also uses a fictional sample dataset. They do not describe any real merchant, forwarder, job, order, parcel, payout or customer.']

  },
  {
    id: 'retention',
    heading: 'Retention and deletion',
    paragraphs: [
    'Demo form entries are never transmitted, so there is no server-side record of them to retain or delete. E-commerce workspace runs are retained so you can reopen and export them; review your deployment’s retention settings before using production data. Freight preview data is held in browser memory only and clears when you reload or leave the page.']

  },
  {
    id: 'security',
    heading: 'Security',
    paragraphs: [
    'This is a demonstration service and no production security programme or compliance certification is claimed. The e-commerce workspace uses account-scoped access and encrypted transfer, but you should not rely on it for regulated or confidential data without your own review. Do not enter real customer or payment data into the demo form.']

  },
  {
    id: 'sharing',
    heading: 'Sharing',
    paragraphs: [
    'We do not sell, rent or share demo form entries because they are never transmitted to us. E-commerce account data is not shared with other accounts. External requests described above include the Google Fonts font download and the sign-in provider used by the e-commerce workspace.']

  },
  {
    id: 'changes',
    heading: 'Changes to this policy',
    paragraphs: [
    'This policy will be updated if the prototype changes or before any production service begins. The date at the top of the page shows the latest revision.']

  },
  {
    id: 'contact',
    heading: 'Questions',
    paragraphs: [
    'This academic prototype does not publish a live support email, phone number or business address. Any questions should be directed to the project owner or institution through the channel provided for the demonstration.']
  }]

};

export const termsOfService: LegalDocument = {
  title: 'Terms of Service',
  lastUpdated: 'October 25, 2026',
  intro:
  'These terms govern use of the Marginovia demonstration website. It is a demonstration, not a commercial service, and no commercial functionality is offered.',
  sections: [
  {
    id: 'the-prototype',
    heading: 'The prototype',
    paragraphs: [
    'This site is a demonstration of a proposed reconciliation product for B2B and B2C businesses. The public pages present marketing content, a sample dashboard and an in-browser freight preview. An e-commerce workspace accepts sign-in and file uploads for reconciliation. No payments, courier claims or money transfers are provided.']

  },
  {
    id: 'demo-form',
    heading: 'Demo request form',
    paragraphs: [
    'The request form validates the email address and transaction volume in your browser and then displays a demo result. It does not create, send or store a request, and no response will follow. Do not enter confidential or third-party personal data.']

  },
  {
    id: 'findings',
    heading: 'Sample findings are illustrative',
    paragraphs: [
    'Every metric, finding, chart and table shown on the public pages and in the freight preview is fictional sample data. A sample “discrepancy” is not evidence of a real loss and must not be relied on for any business, accounting, tax or legal decision.']

  },
  {
    id: 'not-advice',
    heading: 'No financial or legal advice',
    paragraphs: [
    'The content is informational and demonstrative only. It is not accounting, tax, legal or financial advice.']

  },
  {
    id: 'pricing',
    heading: 'Pricing',
    paragraphs: [
    'Prices and plan features shown are proposed and illustrative. No checkout, subscription or charge is available through this prototype.']

  },
  {
    id: 'acceptable-use',
    heading: 'Acceptable use',
    paragraphs: ['You agree not to:'],
    bullets: [
    'Enter real customer, payment or confidential business data into the demo form.',
    'Misrepresent the sample dashboard or freight preview as a real analysis of any business.',
    'Attempt to disrupt, overload or gain unauthorised access to the site or its hosting.',
    'Use the site for any unlawful purpose.']

  },
  {
    id: 'intellectual-property',
    heading: 'Content and intellectual property',
    paragraphs: [
    'The Marginovia name, written content, visual design and sample dashboard are presented for this demonstration. You may view and share the site for evaluation purposes, but you may not present it as a live commercial service.']

  },
  {
    id: 'availability',
    heading: 'Availability and changes',
    paragraphs: [
    'The prototype is provided “as is” for demonstration and evaluation. It may change, break or be taken offline without notice, and no availability or accuracy guarantee is given.']

  },
  {
    id: 'liability',
    heading: 'Limitation of liability',
    paragraphs: [
    'To the extent permitted by law, the project owner is not liable for any loss arising from use of, or reliance on, this prototype or its sample data. No fees are charged for the prototype.']

  },
  {
    id: 'governing-law',
    heading: 'Governing law',
    paragraphs: ['These terms are governed by the laws of Pakistan.']
  },
  {
    id: 'contact',
    heading: 'Questions',
    paragraphs: [
    'This academic prototype does not publish a live support email, phone number or business address. Any questions should be directed to the project owner or institution through the channel provided for the demonstration.']
  }]

};
