export type PlanId = 'free' | 'growth' | 'business';

export type PricingTier = {
  id: PlanId;
  name: string;
  price: string;
  description: string;
  cta: string;
  features: string[];
};

export const pricingTiers: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: 'PKR 0',
    description: 'For a first review of one reconciliation run.',
    cta: 'Request access',
    features: [
      'Upload the CSV exports you already have',
      'Expected vs. recorded payment summary',
      'Outstanding balances and review list',
      'Runs stored for your signed-in account',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 'PKR 3,500',
    description: 'For teams reviewing settlements every month.',
    cta: 'Request access',
    features: [
      'Everything in Free',
      'Monthly volume confirmed during onboarding',
      'Continued settlement tracking',
      'Source-row references for each finding',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 'PKR 7,500',
    description: 'For higher volumes and a defined access scope.',
    cta: 'Request access',
    features: [
      'Everything in Growth',
      'Higher volume reviewed before invitation',
      'Access and support scope agreed during onboarding',
      'Transaction limits confirmed before access',
    ],
  },
];

export const pricingNote =
  'Prices are shown in PKR. Access is by invitation. Volume, scope, and available features are confirmed before onboarding.';
