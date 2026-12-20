import { ArrowRightIcon } from 'lucide-react';
import { ButtonLink } from './ButtonLink';
import { reportTotals } from '../data/sampleReport';
import { brand } from '../data/brand';

export function Hero({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  return (
    <section id="top" aria-labelledby="hero-heading" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-7 px-5 py-10 sm:py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-24">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink">{brand.hero.eyebrow}</p>
          <h1
            id="hero-heading"
            className="mt-5 font-display text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.5rem]"
          >
            {brand.hero.heading}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{brand.hero.body}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <ButtonLink href="/demo" size="lg">
              {brand.cta.primary}
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/#how-it-works" size="lg" variant="secondary">
              How it works
            </ButtonLink>
          </div>

          <p className="mt-4 hidden sm:block border-l-2 border-accent pl-4 text-sm leading-relaxed text-muted">{brand.hero.supporting}</p>
        </div>

        <figure className="min-w-0 w-full max-w-3xl justify-self-center lg:max-w-lg lg:justify-self-end">
          <div className="overflow-hidden border border-line bg-surface">
            <img
              src={`/images/sample-report-${theme}.webp`}
              srcSet={`/images/sample-report-${theme}.webp 512w, ` +
                [768, 1024, 1536, 2304].map(width => `/images/sample-report-${width}-${theme}.webp ${width}w`).join(', ')}
              sizes="(min-width: 1024px) 510px, (min-width: 816px) 766px, (min-width: 640px) calc(100vw - 50px), calc(100vw - 42px)"
              alt={`Sample settlements: expected ${reportTotals.expected}, settled ${reportTotals.settled}, outstanding ${reportTotals.outstanding}. Includes ${reportTotals.provisional} in provisional discrepancies.`}
              width={512}
              height={324}
              className="block h-auto w-full"
            />
          </div>
          <figcaption className="mt-3 flex flex-col gap-1 text-xs text-muted">
            <span>Sample reconciliation report · synthetic data</span>
            <span>Flagged findings are provisional, not confirmed losses.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
