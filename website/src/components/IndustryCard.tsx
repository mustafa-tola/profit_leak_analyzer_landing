import { Link } from 'react-router-dom';
import type { Industry } from '../data/industries';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

type IndustryCardProps = {
  industry: Industry;
  index: number;
  headingLevel?: 'h2' | 'h3';
};

export function IndustryCard({ industry, index, headingLevel = 'h3' }: IndustryCardProps) {
  const t = useTranslation();
  const Heading = headingLevel;
  const headingId = `industry-${industry.id}-heading`;
  const available = industry.status === 'available';

  return (
    <section aria-labelledby={headingId} className="border-t border-line pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
          {t(indexedKey('industries.items', index, '.summary'))}
        </p>
        <p className={`text-xs font-semibold ${available ? 'text-accent-ink' : 'text-warn'}`}>
          {t(indexedKey('industries.items', index, '.statusLabel'))}
        </p>
      </div>
      <Heading id={headingId} className="mt-4 font-display text-2xl font-semibold text-ink">
        {t(indexedKey('industries.items', index, '.name'))}
      </Heading>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        {t(indexedKey('industries.items', index, '.description'))}
      </p>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        {industry.examples.map((example, exampleIndex) => (
          <li key={example} className="text-sm text-ink/80">
            {t(indexedKey(`industries.items[${index}].examples`, exampleIndex))}
          </li>
        ))}
      </ul>
      <Link
        to={industry.href}
        className={`mt-6 inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          available ? 'action-fill' : 'border border-line bg-surface text-ink hover:bg-subtle'
        }`}
      >
        {t(indexedKey('industries.items', index, '.cta'))}
      </Link>
    </section>
  );
}
