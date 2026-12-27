/**
 * Verbatim English copy for the public site.
 *
 * Every string here matches the approved R4-01/R4-02 rendered English byte for
 * byte. Financial amounts, reference numbers and currency codes remain intact
 * for future translation catalogs; `{param}` tokens are fixed by the gate.
 */
import { privacyPolicy, termsOfService } from '../../data/legal';
import { volumeOptions } from '../../data/leadForm';
import { sampleReportNotice } from '../../data/sampleReport';

const legalDocument = (document: typeof privacyPolicy) => ({
  title: document.title,
  lastUpdated: document.lastUpdated,
  intro: document.intro,
  sections: document.sections.map((section) => ({
    id: section.id,
    heading: section.heading,
    paragraphs: [...section.paragraphs],
    bullets: section.bullets ? [...section.bullets] : [],
  })),
});

export const publicMessages = {
  nav: {
    ariaBanner: 'Primary navigation',
    ariaPrimary: 'Primary',
    ariaMobile: 'Mobile',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  footer: {
    description: 'For e-commerce and freight businesses. Compare expected and recorded money, then review the differences.',
    ariaSite: 'Site',
    siteHeading: 'Site',
    ariaLegal: 'Legal',
    legalHeading: 'Legal',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    contactHeading: 'Contact',
    requestAccess: 'Request access',
    invitationOnly: 'New accounts are by invitation.',
    copyright: 'Copyright 2026 Marginovia. All rights reserved.',
    exampleFigures: 'Figures shown on this site are examples.',
    languageLabel: 'Language',
    languageHelp: 'More languages coming soon.',
    languageComingSoon: ' (coming soon)',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
  },
  hero: {
    proofPoints: [
      { label: 'You add', value: 'Orders, shipments, settlements, or job files' },
      { label: 'We check', value: 'Expected money vs. recorded money' },
      { label: 'You get', value: 'A clear list of what to review' },
    ],
    sampleReport: 'Sample report',
    reportAlt: 'Sample Marginovia report showing expected amounts, recorded amounts, and items to review.',
    summaryCard: {
      ariaLabel: 'Sample reconciliation summary',
      runLine: 'Sample run · 1,486 transactions',
      potentialDiscrepancies: 'Potential settlement discrepancies',
      headlineAmount: 'PKR 38,240',
      reviewNote: '47 records flagged for review — provisional, not confirmed losses',
      recordsSuffix: ' · {count} records',
      evidenceTitle: 'Evidence attached',
      evidenceBody: 'Traceable to source rows',
      footerStats: [
        { label: 'Fees & deductions', value: 'PKR 412,860' },
        { label: 'Returns rate', value: '19.2%' },
        { label: 'Outstanding', value: 'PKR 168,900' },
      ],
    },
  },
  capabilities: {
    eyebrow: 'What you can see',
    title: 'Clear numbers. Clear source.',
    description: 'See what was expected, what was recorded, what is missing, and which row it came from.',
    figureAlt: 'Sample item showing the amount, status, and source row for a difference.',
    figureCaption: 'Sample item. Example data.',
    items: [
      {
        id: '01',
        title: 'Payment check',
        status: 'Available for e-commerce',
        description: 'Compare what you should receive with what was paid. See matched, missing, and different amounts.',
      },
      {
        id: '02',
        title: 'Items to review',
        status: 'Available for e-commerce',
        description: 'Late, partial, or unexpected charges are listed with the original row so you can check them.',
      },
      {
        id: '03',
        title: 'Job profit check',
        status: 'Freight preview',
        description: 'Compare expected and recorded money for each freight job. See balances from the same records.',
      },
    ],
  },
  solutions: {
    eyebrow: 'Two workflows',
    title: 'Built for the work you do.',
    description: 'E-commerce and freight use different records. Marginovia keeps them separate so results are easy to follow.',
    items: [
      {
        label: 'E-commerce sellers',
        title: 'Check courier payments against your orders.',
        description: 'See which payments arrived, which are missing, and which charges need a look.',
        status: 'Available',
        linkLabel: 'See e-commerce details',
      },
      {
        label: 'Freight forwarders',
        title: 'Check profit and balances for each job.',
        description: 'Compare expected and recorded money for each job. Preview uses sample data.',
        status: 'Preview',
        linkLabel: 'See freight details',
      },
    ],
  },
  productDemo: {
    eyebrow: 'Sample report',
    title: 'See the problem and the source row.',
    findingIntro: 'Each finding shows the amount, why it was flagged, and where it came from.',
    openFullReport: 'Open the full sample report',
    qualification: 'Figures are examples. Flagged items need review before action.',
    exampleFindings: 'Example findings',
    table: {
      caption: 'Example findings with sample references and amounts that need review',
      findingAndSource: 'Finding and source',
      amount: 'Amount',
    },
  },
  leadForm: {
    eyebrow: 'Request access',
    title: 'Ask for an invitation.',
    description: 'New accounts are by invitation. You can see the sample report first.',
    privacyNotice: 'Do not share passwords or customer files in this form.',
    receivedTitle: 'Request received',
    receivedBody: 'Your request was sent. We will use the details you provided to confirm the workflow and next steps.',
    detailsTitle: 'Business details',
    detailsSubtitle: 'This does not create an account.',
    closedTitle: 'Online requests are not open yet.',
    closedBeforeLink: 'You can ',
    closedLink: 'view the sample report',
    closedAfterLink: ' now. This form will open when invitations open.',
    fields: {
      email: 'Work email',
      emailPlaceholder: 'name@company.com',
      company: 'Company',
      companyPlaceholder: 'Company name',
      workflow: 'Workflow',
      volume: 'Monthly volume',
      plan: 'Plan of interest',
    },
    options: {
      workflowPlaceholder: 'Select a workflow',
      ecommerce: 'E-commerce settlement reconciliation',
      freight: 'Freight forwarding (preview)',
      volumePlaceholder: 'Select a range',
      planOption: '{name} - {price} / month',
    },
    volumeOptions: [...volumeOptions] as string[],
    validation: {
      emailRequired: 'Enter your work email.',
      emailInvalid: 'Enter a valid email address.',
      companyRequired: 'Enter your company name.',
      workflowRequired: 'Select a workflow.',
      volumeRequired: 'Select your monthly transaction volume.',
      submitError: 'The request could not be sent. Please try again later.',
    },
    sending: 'Sending request...',
    submit: 'Request access',
  },
  legal: {
    backToHome: 'Back to home',
    lastUpdated: 'Last updated {date}',
    notice: 'Academic prototype notice. This document describes the current demo only and is not a commercial policy.',
    onThisPage: 'On this page',
    alsoSeeBefore: 'Also see our',
    documents: {
      privacy: legalDocument(privacyPolicy),
      terms: legalDocument(termsOfService),
    },
  },
  demo: {
    eyebrow: 'September 2026 · Synthetic data',
    title: 'Sample reconciliation report',
    body: 'A walkthrough of the e-commerce workspace using synthetic September 2026 data. Expected amounts, verified payments, outstanding balances and provisional findings are shown together, with the sample source rows behind each flagged item.',
    notice: sampleReportNotice,
    summaryTitle: 'September 2026 · Sample settlements',
    summaryLabels: ['Expected', 'Settled', 'Outstanding'],
    provisional: 'Provisional discrepancies',
    provisionalHint: 'Included in outstanding balances. Subject to review.',
    ariaDashboard: 'Sample e-commerce dashboard',
    chartUnavailable: 'Chart unavailable. Tabular figures remain visible.',
    chartLoading: 'Loading chart...',
    traceHeading: 'How to read a finding',
    traceBody: 'Each row below maps a provisional finding to its synthetic source reference. No real customer, order or settlement record is included.',
    traceFootnote: 'Each reference identifies one example in a group. The amount covers the full group and remains provisional.',
    freightHeading: 'Freight figures are preview-only',
    freightBody: 'The freight workflow uses a separate set of sample jobs. Its figures are shown here for method comparison, not as part of the e-commerce settlement cohort above.',
    freightLabels: ['Fixture', 'Status', 'Comparable jobs', 'Net variance'],
    comparableJobsValue: '{count} of {total}',
    returnHome: 'Return to the homepage',
  },
  notFound: {
    eyebrow: 'Page not found',
    title: 'We could not find that page',
    body: 'The address may be out of date, or the page may have moved. You can return to the home page or see the workspaces Marginovia offers.',
    backHome: 'Back to home',
    seeWorkflows: 'See what Marginovia does',
  },
  accessibility: {
    loadingPage: 'Loading page',
  },
} as const;
