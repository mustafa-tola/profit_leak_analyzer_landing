import { IndustryCard } from './IndustryCard';
import { industries } from '../data/industries';
import { useTranslation } from '../i18n/useTranslation';

export function IndustriesSection() {
  const t = useTranslation();

  return (
    <section id="industries-summary" aria-labelledby="industries-summary-heading" className="border-y border-line bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
          {t('industries.intro.eyebrow')}
        </p>
        <h2 id="industries-summary-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {t('industries.intro.title')}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{t('industries.intro.description')}</p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {industries.map((industry, index) => (
            <IndustryCard key={industry.id} industry={industry} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
