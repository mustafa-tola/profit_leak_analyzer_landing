import { CheckIcon } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { ButtonLink } from './ButtonLink';
import { pricingTiers } from '../data/pricing';
import type { PlanId, PricingTier } from '../data/pricing';

type PricingProps = {
  onSelectPlan: (plan: PlanId) => void;
};

const palette = {
  featured: {
    card: 'bg-[#0B1F44] shadow-lift ring-1 ring-[#0B1F44] dark:ring-2 dark:ring-accent',
    title: 'text-[#F1F5F9]',
    body: 'text-[#F1F5F9]/85',
    note: 'text-[#E2E8F0]',
    divider: 'border-[#E2E8F0]/20',
    check: 'text-[#10B981]',
    feature: 'text-[#F1F5F9]/90',
  },
  standard: {
    card: 'border border-line bg-surface',
    title: 'text-ink',
    body: 'text-muted',
    note: 'text-muted',
    divider: 'border-line',
    check: 'text-accent-ink',
    feature: 'text-ink',
  },
};

export function Pricing({ onSelectPlan }: PricingProps) {
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="pricing-heading"
          title="Simple pricing that grows with your business"
          description="Start free with one reconciliation run, then upgrade for higher volumes, ongoing tracking and team workflows — for e-commerce parcels or freight jobs."
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {pricingTiers.map((tier) => (
            <PricingCard key={tier.id} tier={tier} onSelect={() => onSelectPlan(tier.id)} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingCard({ tier, onSelect }: { tier: PricingTier; onSelect: () => void }) {
  const c = tier.featured ? palette.featured : palette.standard;

  return (
    <article className={`relative flex flex-col rounded-[14px] p-7 sm:p-8 ${c.card}`}>
      <div className="flex items-center justify-between">
        <h3 className={`font-display text-lg font-bold ${c.title}`}>{tier.name}</h3>
        {tier.featured && (
          <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-white">
            Most popular
          </span>
        )}
      </div>
      <p className={`mt-2 min-h-[3rem] text-sm leading-relaxed ${c.body}`}>{tier.description}</p>

      <div className="mt-6 flex items-baseline gap-1.5">
        <span className={`text-4xl font-bold tracking-tight tabular-nums ${c.title}`}>
          {tier.price}
        </span>
        <span className={`text-sm ${c.body}`}>/ month</span>
      </div>

      <div className="mt-7">
        <ButtonLink
          href={tier.id === 'free' ? '/industries' : '#get-started'}
          fullWidth
          variant={tier.featured ? 'primary' : 'secondary'}
          onClick={onSelect}
        >
          {tier.cta}
        </ButtonLink>
      </div>

      <ul className={`mt-8 space-y-3 border-t pt-7 ${c.divider}`}>
        {tier.features.map((f) => (
          <li key={f} className="flex gap-3">
            <CheckIcon className={`mt-0.5 h-4 w-4 shrink-0 ${c.check}`} aria-hidden="true" />
            <span className={c.feature}>{f}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
