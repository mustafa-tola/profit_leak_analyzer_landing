import { Link } from 'react-router-dom';
import { ArrowRight, CheckIcon, Package, Ship } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SampleBadge } from './SampleBadge';
import type { Industry, IndustryIconKey } from '../data/industries';

const industryIcons: Record<IndustryIconKey, LucideIcon> = {
  ecommerce: Package,
  freight: Ship,
};

type IndustryCardProps = {
  industry: Industry;
  headingLevel?: 'h2' | 'h3';
  stretch?: boolean;
};

export function IndustryCard({ industry, headingLevel = 'h3', stretch = false }: IndustryCardProps) {
  const Icon = industryIcons[industry.icon];
  const Heading = headingLevel;
  const headingId = `industry-${industry.id}-heading`;

  return (
    <section aria-labelledby={headingId} className="card flex flex-col p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[9px] bg-accent-soft text-accent-ink">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold tracking-wide text-muted">
            {industry.model}
          </span>
        </div>
        {industry.status === 'preview' ? (
          <SampleBadge label={industry.statusLabel} />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent-ink">
            <CheckIcon className="h-3 w-3" aria-hidden="true" />
            {industry.statusLabel}
          </span>
        )}
      </div>

      <Heading id={headingId} className="mt-5 font-display text-xl font-semibold text-ink">
        {industry.name}
      </Heading>
      <p className="mt-1 text-sm font-semibold text-accent-ink">{industry.summary}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{industry.description}</p>

      <ul className="mt-5 space-y-2">
        {industry.examples.map((example) => (
          <li key={example} className="flex items-start gap-2 text-sm text-ink/80">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            <span>{example}</span>
          </li>
        ))}
      </ul>

      <Link
        to={industry.href}
        className={`${industry.status === 'preview' ? 'btn-secondary' : 'btn-primary'} ${stretch ? 'mt-auto' : 'mt-6'} w-fit`}>
        {industry.cta}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
