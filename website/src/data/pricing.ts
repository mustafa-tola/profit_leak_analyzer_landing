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
    description: 'Evaluate one reconciliation run.',
    cta: 'Request access',
    features: [
      'Upload the CSV exports you already have',
      'Expected vs verified payment summary',
      'Outstanding balances and exception view',
      'Account-scoped run history',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 'PKR 3,500',
    description: 'Review settlements every month.',
    cta: 'Request demo',
    features: [
      'Everything in Free',
      'Monthly volume confirmed at onboarding',
      'Continued settlement tracking',
      'Same source-row evidence on each finding',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 'PKR 7,500',
    description: 'Discuss higher transaction volumes.',
    cta: 'Request demo',
    features: [
      'Everything in Growth',
      'Higher volume reviewed before invitation',
      'Access and support scope agreed at onboarding',
      'Transaction limits confirmed before access',
    ],
  },
];

export const pricingNote =
  'Prices and features are indicative. All plans require invitation-only onboarding.';
