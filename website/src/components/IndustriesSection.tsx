import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { IndustryCard } from './IndustryCard';
import { futureIndustries, industries, industriesIntro } from '../data/industries';

export function IndustriesSection() {
  return (
    <section id="industries" aria-labelledby="industries-heading" className="border-y border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
          {industriesIntro.eyebrow}
        </p>
        <div className="mt-3">
          <SectionHeader
            id="industries-heading"
            title={industriesIntro.title}
            description={industriesIntro.description}
            aside={
              <Link
                to="/industries"
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-accent-ink shadow-sm hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                Compare workspaces
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {industries.map((industry) => (
            <IndustryCard key={industry.id} industry={industry} />
          ))}
        </div>

        <p className="mt-8 text-sm text-muted">
          <span className="font-semibold text-ink">Also a fit:</span>{' '}
          {futureIndustries.join(' · ')}.{' '}
          <Link to="/industries" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
            See how the platform extends
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
