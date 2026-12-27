export type PlanId = 'free' | 'growth' | 'business';

export type PricingTier = {
  id: PlanId;
  name: string;
  price: string;
  description: string;
  features: string[];
};

export const pricingTiers: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: 'PKR 0',
    description: 'For a first check of your records.',
    features: [
      'Upload your CSV files',
      'See expected vs. recorded payments',
      'See unpaid amounts and items to review',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 'PKR 3,500',
    description: 'For teams checking payments every month.',
    features: [
      'Everything in Free',
      'Monthly volume confirmed when we set up your account',
      'Track payments month by month',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 'PKR 7,500',
    description: 'For higher volume and a clear access plan.',
    features: [
      'Everything in Growth',
      'Higher volume reviewed before invitation',
      'Access and support agreed when we set up your account',
    ],
  },
];

export const pricingNote =
  'Prices are in PKR. New accounts are by invitation. We confirm volume and access before setting up your account.';
