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
    <section id="pricing" aria-labelledby="pricing-heading" className="border-t border-line bg-canvas py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="pricing-heading"
          title="E-commerce plans and pricing"
          description="Choose a starting point for your demo. We confirm monthly volume and access before sending an invitation."
        />

        <div className="mt-6 grid gap-px border border-line bg-line md:grid-cols-3">
          {pricingTiers.map((tier) => (
            <PricingCard key={tier.id} tier={tier} onSelect={() => onSelectPlan(tier.id)} />
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">{pricingNote}</p>
      </div>
    </section>
  );
}

function PricingCard({ tier, onSelect }: { tier: PricingTier; onSelect: () => void }) {
  return (
    <article className="grid bg-surface p-5 md:row-span-5 md:grid-rows-subgrid lg:p-8">
      <h3 className="font-display text-lg font-semibold text-ink">{tier.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{tier.description}</p>

      <div className="mt-4 flex flex-wrap items-baseline gap-1.5 md:flex-col lg:flex-row">
        <span className="text-3xl lg:text-4xl font-semibold tracking-tight tabular-nums text-ink">{tier.price}</span>
        <span className="text-sm text-muted">/ month</span>
      </div>

      <div className="mt-4">
        <ButtonLink href="/#request-demo" variant="secondary" fullWidth onClick={onSelect}>
          {tier.cta}
        </ButtonLink>
      </div>

      <ul className="mt-5 space-y-2 border-t border-line pt-4">
        {tier.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm leading-relaxed text-ink/80">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
