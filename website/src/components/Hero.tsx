import { Link } from 'react-router-dom';
import { ArrowRightIcon, FileSpreadsheetIcon, LayoutDashboardIcon } from 'lucide-react';
import { ButtonLink } from './ButtonLink';
import { HeroSummaryCard } from './HeroSummaryCard';
import { brand } from '../data/brand';
import { industries } from '../data/industries';

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-heading" className="relative">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24 lg:pt-20">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-ink">{brand.hero.eyebrow}</p>
          <h1
            id="hero-heading"
            className="mt-4 font-display text-[2.5rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
            {brand.hero.heading}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{brand.hero.body}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/industries" size="lg">
              {brand.cta.primary}
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="#demo" size="lg" variant="secondary">
              <LayoutDashboardIcon className="h-4 w-4" aria-hidden="true" />
              {brand.cta.demo}
            </ButtonLink>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <FileSpreadsheetIcon className="h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            {brand.hero.supporting}
          </p>
        </div>

        <HeroSummaryCard />
      </div>

      <div className="border-y border-line bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-muted">Built for</p>
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {industries.map((industry, index) => (
              <li key={industry.id} className="flex items-center gap-3">
                {index > 0 && <span className="text-line" aria-hidden="true">·</span>}
                <Link
                  to={industry.href}
                  className="rounded-sm text-[15px] font-semibold tracking-tight text-ink/70 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  {industry.shortName}
                  <span className="ml-1.5 text-xs font-medium uppercase tracking-wide text-muted">{industry.model}</span>
                </Link>
              </li>
            ))}
            <li className="text-[15px] font-medium text-muted">and more industries</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
