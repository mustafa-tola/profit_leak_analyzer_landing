import { ArrowRightIcon } from 'lucide-react';
import { ButtonLink } from './ButtonLink';
import { brand } from '../data/brand';

const proofPoints = [
  { label: 'Inputs', value: 'Orders, shipments, settlements, jobs' },
  { label: 'Checks', value: 'Expected amount vs. recorded amount' },
  { label: 'Result', value: 'A review list with source rows' },
];

export function Hero({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  return (
    <section id="top" aria-labelledby="hero-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="min-w-0">
            <p className="text-[13px] font-medium tracking-wide text-accent-ink">{brand.hero.eyebrow}</p>
            <h1
              id="hero-heading"
              className="mt-5 max-w-3xl font-display text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[4rem]"
            >
              {brand.hero.heading}
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-8 text-muted">{brand.hero.body}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/demo" size="lg">
                {brand.cta.primary}
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/#request-demo" size="lg" variant="secondary">
                {brand.cta.secondary}
              </ButtonLink>
            </div>

            <p className="mt-5 max-w-lg text-sm leading-6 text-muted">{brand.hero.supporting}</p>

            <dl className="mt-10 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
              {proofPoints.map((point) => (
                <div key={point.label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{point.label}</dt>
                  <dd className="mt-2 text-sm leading-6 text-ink">{point.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="min-w-0 lg:pt-4">
            <div className="overflow-hidden border border-line bg-canvas shadow-[0_24px_60px_-40px_rgba(11,31,68,0.35)]">
              <div className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3">
                <p className="text-xs font-medium text-muted">Sample reconciliation report</p>
                <p className="text-xs text-muted">Synthetic data</p>
              </div>
              <img
                src={`/images/sample-report-${theme}.webp`}
                srcSet={`/images/sample-report-${theme}.webp 512w, ` +
                  [768, 1024, 1536, 2304].map(width => `/images/sample-report-${width}-${theme}.webp ${width}w`).join(', ')}
                sizes="(min-width: 1024px) 560px, (min-width: 640px) calc(100vw - 50px), calc(100vw - 42px)"
                alt="Sample Marginovia report showing expected amounts, settled amounts, outstanding balances, and findings that need review."
                width={1024}
                height={648}
                className="block h-auto w-full"
                loading="eager"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs leading-5 text-muted">
              <span>Real product screen. Figures shown are sample data.</span>
              <span>Flagged items are provisional until reviewed.</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
