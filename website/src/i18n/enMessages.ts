/**
 * Approved English content is the single source of truth for all translations.
 *
 * This shared message structure references the approved R4-01 data modules
 * directly instead of duplicating strings, so a future translation catalog
 * cannot drift from the published English copy. No component copy is rewritten
 * in R4-02.
 */
import { brand } from '../data/brand';
import { faqs } from '../data/faqs';
import { industries, industriesIntro } from '../data/industries';
import { volumeOptions } from '../data/leadForm';
import { footerLinks, navLinks } from '../data/navigation';
import { pricingNote, pricingTiers } from '../data/pricing';
import { principles } from '../data/principles';
import { steps } from '../data/steps';

export const enMessages = {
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
    steps: steps.map(({ title, description, detail }) => ({ title, description, detail })),
  },
  trust: {
    principles: principles.map(({ title, description }) => ({ title, description })),
  },
  pricing: {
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
    items: faqs.map(({ question, answer }) => ({ question, answer })),
  },
  leadForm: {
    volumeOptions: [...volumeOptions],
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

export type Messages = typeof enMessages;
