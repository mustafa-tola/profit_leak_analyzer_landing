import { Link } from 'react-router-dom';
import { IndustryCard } from '../components/IndustryCard';
import { futureIndustries, industries, industriesIntro } from '../data/industries';

export function IndustriesPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
        {industriesIntro.eyebrow}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Built for your business
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
        Marginovia reconciles money for B2B and B2C businesses. Pick the workspace that matches how
        your business earns and settles — each keeps its own data and results separate.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {industries.map((industry) => (
          <IndustryCard key={industry.id} industry={industry} headingLevel="h2" stretch />
        ))}
      </div>

      <section aria-labelledby="future-industries-heading" className="mt-10 rounded-[14px] border border-line bg-surface p-5 sm:p-6">
        <h2 id="future-industries-heading" className="font-display text-lg font-semibold text-ink">
          More industries, one evidence-first model
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          The same reconciliation approach fits any business that matches many transactions against
          orders, invoices or jobs. We are exploring:
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {futureIndustries.map((industry) => (
            <li
              key={industry}
              className="rounded-full border border-line bg-canvas px-3 py-1.5 text-sm font-medium text-ink/80">
              {industry}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          <Link to="/#get-started" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
            Tell us about your business
          </Link>{' '}
          and what you would want reconciled first.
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
