import { IndustryCard } from './IndustryCard';
import { industries, industriesIntro } from '../data/industries';

export function IndustriesSection() {
  return (
    <section id="industries-summary" aria-labelledby="industries-summary-heading" className="border-y border-line bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
          {industriesIntro.eyebrow}
        </p>
        <h2 id="industries-summary-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {industriesIntro.title}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{industriesIntro.description}</p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {industries.map((industry) => (
            <IndustryCard key={industry.id} industry={industry} />
          ))}
        </div>
      </div>
    </section>
  );
}
