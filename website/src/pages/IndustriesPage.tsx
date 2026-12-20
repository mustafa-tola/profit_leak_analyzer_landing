import { Link } from 'react-router-dom';
import { IndustryCard } from '../components/IndustryCard';
import { industries, industriesIntro } from '../data/industries';

export function IndustriesPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
        {industriesIntro.eyebrow}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {industriesIntro.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{industriesIntro.description}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {industries.map((industry) => (
          <IndustryCard key={industry.id} industry={industry} headingLevel="h2" />
        ))}
      </div>

      <section aria-labelledby="workflow-limits-heading" className="mt-10 border-t border-line pt-8">
        <h2 id="workflow-limits-heading" className="font-display text-lg font-semibold text-ink">
          Supported workflows only
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          These are the two workflows available in this prototype. We do not claim support for other industries or a
          product roadmap beyond them.
        </p>
        <p className="mt-4 text-sm text-muted">
          <Link to="/#request-demo" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
            Tell us which workflow you need
          </Link>{' '}
          before an invitation is issued.
        </p>
      </section>

      <p className="mt-8 text-sm text-muted">
        <Link to="/" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
          Back to the Marginovia home page
        </Link>
      </p>
    </main>
  );
}
