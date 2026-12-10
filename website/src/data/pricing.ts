export type PlanId = 'free' | 'growth' | 'business';

export type PricingTier = {
  id: PlanId;
  name: string;
  price: string;
  description: string;
  cta: string;
  featured?: boolean;
  features: string[];
};

export const pricingTiers: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: 'PKR 0',
    description: 'Run your first reconciliation and see where your money stands.',
    cta: 'Start free',
    features: [
      'Upload the exports you already have',
      'Expected vs verified payment summary',
      'Outstanding balances & exceptions view',
      'Account-scoped run history',
      'CSV export-ready results',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 'PKR 3,500',
    description: 'For growing operations handling more parcels or jobs each month.',
    cta: 'Request Growth demo',
    featured: true,
    features: [
      'Higher monthly transaction volumes',
      'Unlimited reconciliation runs',
      'Settlement tracking & overdue visibility',
      'Detailed exception evidence and filters',
      'Priority onboarding support',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 'PKR 7,500',
    description: 'For high-volume brands, forwarders and finance teams that need control and visibility.',
    cta: 'Talk to sales',
    features: [
      'Large-volume reconciliation workflows',
      'Everything in Growth',
      'Team access and review workflows',
      'Advanced reporting & audit-friendly history',
      'Dedicated support and rollout assistance',
    ],
  },
];
