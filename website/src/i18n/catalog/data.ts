/**
 * Canonical English copy sourced from the approved R4-01 data modules.
 *
 * Referencing the data modules directly keeps the translation structure in
 * lockstep with published English instead of duplicating strings by hand.
 */
import { brand } from '../../data/brand';
import { findings, kpis } from '../../data/dashboard';
import { faqs } from '../../data/faqs';
import { industries, industriesIntro } from '../../data/industries';
import { footerLinks, navLinks } from '../../data/navigation';
import { pricingNote, pricingTiers } from '../../data/pricing';
import { principles } from '../../data/principles';
import { steps } from '../../data/steps';

export const dataMessages = {
  brand: {
    name: brand.name,
    descriptor: brand.descriptor,
    audience: brand.audience,
    heroEyebrow: brand.hero.eyebrow,
    heroHeading: brand.hero.heading,
    heroBody: brand.hero.body,
    heroSupporting: brand.hero.supporting,
    ctaPrimary: brand.cta.primary,
    ctaSecondary: brand.cta.secondary,
    ctaSignIn: brand.cta.signIn,
    ctaWorkspace: brand.cta.workspace,
  },
  navigation: {
    primary: navLinks.map(({ label, href }) => ({ label, href })),
    footer: footerLinks.map(({ label, href }) => ({ label, href })),
  },
  howItWorks: {
    eyebrow: 'How it works',
    title: 'Upload files. See what to check.',
    description: 'Use the CSV files you already have. No portal passwords needed.',
    steps: steps.map(({ title, description, detail }) => ({ title, description, detail })),
  },
  trust: {
    eyebrow: 'How to use a finding',
    title: 'A finding shows where to look.',
    description: 'Check the expected amount, the recorded amount, and the original row before you act.',
    principles: principles.map(({ title, description }) => ({ title, description })),
  },
  pricing: {
    eyebrow: 'Pricing',
    title: 'Simple plans for e-commerce sellers',
    description: 'Start with the free sample report. We confirm volume and access before setting up your account.',
    currencyPeriod: 'PKR / month',
    perMonth: '/ month',
    choosePlan: 'Choose {name}',
    tiers: pricingTiers.map(({ id, name, price, description, features }) => ({
      id,
      name,
      price,
      description,
      features: [...features],
    })),
    note: pricingNote,
  },
  faqs: {
    eyebrow: 'Questions',
    title: 'Common questions',
    description: 'A few quick answers before you request access.',
    items: faqs.map(({ question, answer }) => ({ question, answer })),
  },
  industries: {
    intro: {
      eyebrow: industriesIntro.eyebrow,
      title: industriesIntro.title,
      description: industriesIntro.description,
    },
    items: industries.map(
      ({ id, name, shortName, statusLabel, summary, description, examples, cta, href }) => ({
        id,
        name,
        shortName,
        statusLabel,
        summary,
        description,
        examples: [...examples],
        cta,
        href,
      }),
    ),
    limitsTitle: 'Only these workflows for now',
    limitsBody: 'Marginovia supports these two workflows today. Other industries are not supported yet.',
    backHome: 'Back to the Marginovia home page',
  },
  dashboard: {
    findings: findings.map(({ title }) => ({ title })),
    kpis: kpis.map(({ label, value, detail, note }) => ({
      label,
      value,
      detail,
      ...(note ? { note } : {}),
    })),
  },
  /** Financial and access qualifications that must survive translation intact. */
  qualifications: {
    sampleData: 'Example data',
    figuresAreExamples: 'Real product screen. Figures are examples. Flagged items need review.',
    flaggedNeedsReview: 'A flagged item needs review. It is not a confirmed loss.',
    pricingAndAccess: pricingNote,
    onlineRequestsClosed: 'Online requests are not open yet.',
  },
} as const;
