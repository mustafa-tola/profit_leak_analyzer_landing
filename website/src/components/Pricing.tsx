import { useHref } from 'react-router-dom';
import { CheckIcon } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { pricingTiers } from '../data/pricing';
import type { PlanId, PricingTier } from '../data/pricing';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

type PricingProps = {
  onSelectPlan: (plan: PlanId) => void;
};

export function Pricing({ onSelectPlan }: PricingProps) {
  const t = useTranslation();

  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="border-b border-line bg-surface py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="pricing-heading"
          eyebrow={t('pricing.eyebrow')}
          title={t('pricing.title')}
          description={t('pricing.description')}
        />

        <div className="mt-8 grid gap-px border border-line bg-line lg:grid-cols-3">
          {pricingTiers.map((tier, index) => (
            <PricingCard key={tier.id} tier={tier} index={index} onSelect={() => onSelectPlan(tier.id)} />
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-6 text-muted">{t('pricing.note')}</p>
      </div>
    </section>
  );
}

function PricingCard({ tier, index, onSelect }: { tier: PricingTier; index: number; onSelect: () => void }) {
  const t = useTranslation();
  const name = t(indexedKey('pricing.tiers', index, '.name'));

  return (
    <article className="flex h-full flex-col bg-surface p-6 lg:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{name}</h3>
        <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{t('pricing.currencyPeriod')}</p>
      </div>
      <p className="mt-3 min-h-[3rem] text-sm leading-6 text-muted">
        {t(indexedKey('pricing.tiers', index, '.description'))}
      </p>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="font-display text-4xl font-semibold tracking-tight tabular-nums text-ink">
          {t(indexedKey('pricing.tiers', index, '.price'))}
        </span>
        <span className="text-sm text-muted">{t('pricing.perMonth')}</span>
      </div>

      <div className="mt-7">
        <a
          href={useHref('/#request-demo')}
          onClick={onSelect}
          className={`inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            tier.id === 'growth' ? 'action-fill' : 'border border-line bg-surface text-ink hover:bg-subtle'
          }`}
        >
          {t('pricing.choosePlan', { name })}
        </a>
      </div>

      <ul className="mt-8 space-y-3 border-t border-line pt-6">
        {tier.features.map((feature, featureIndex) => (
          <li key={feature} className="flex gap-3 text-sm leading-6 text-ink/85">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            <span>{t(indexedKey(`pricing.tiers[${index}].features`, featureIndex))}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
