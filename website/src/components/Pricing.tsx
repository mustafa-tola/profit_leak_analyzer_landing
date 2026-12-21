import { CheckIcon } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { ButtonLink } from './ButtonLink';
import { pricingNote, pricingTiers } from '../data/pricing';
import type { PlanId, PricingTier } from '../data/pricing';

type PricingProps = {
  onSelectPlan: (plan: PlanId) => void;
};

export function Pricing({ onSelectPlan }: PricingProps) {
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="border-b border-line bg-surface py-14 sm:py-18 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="pricing-heading"
          eyebrow="Pricing"
          title="Plans for e-commerce settlement review"
          description="Start with a sample report. If the workflow fits, we confirm volume and access before sending an invitation."
        />

        <div className="mt-10 grid gap-px border border-line bg-line lg:grid-cols-3">
          {pricingTiers.map((tier) => (
            <PricingCard key={tier.id} tier={tier} onSelect={() => onSelectPlan(tier.id)} />
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-6 text-muted">{pricingNote}</p>
      </div>
    </section>
  );
}

function PricingCard({ tier, onSelect }: { tier: PricingTier; onSelect: () => void }) {
  return (
    <article className="flex h-full flex-col bg-surface p-6 lg:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{tier.name}</h3>
        <p className="text-[11px] uppercase tracking-[0.12em] text-muted">PKR / month</p>
      </div>
      <p className="mt-3 min-h-[3rem] text-sm leading-6 text-muted">{tier.description}</p>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="font-display text-4xl font-semibold tracking-tight tabular-nums text-ink">{tier.price}</span>
        <span className="text-sm text-muted">/ month</span>
      </div>

      <div className="mt-7">
        <ButtonLink href="/#request-demo" variant={tier.id === 'growth' ? 'primary' : 'secondary'} fullWidth onClick={onSelect}>
          {tier.cta}
        </ButtonLink>
      </div>

      <ul className="mt-8 space-y-3 border-t border-line pt-6">
        {tier.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm leading-6 text-ink/85">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
