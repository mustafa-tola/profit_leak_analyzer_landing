import { Link } from 'react-router-dom';
import { ArrowRight, Package, Ship } from 'lucide-react';
import { SampleBadge } from '../components/SampleBadge';

export function IndustriesPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-center gap-3">
        <SampleBadge label="Prototype · synthetic data only" />
        <p className="text-sm text-muted">Choose the analysis that fits your work.</p>
      </div>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Choose your workflow
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
        You can keep using the existing seller workspace or open the freight forwarding preview. Each workflow
        keeps its own data and results separate.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section aria-labelledby="industry-ecommerce-heading" className="card p-6 sm:p-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-[9px] bg-accent-soft text-accent-ink">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="industry-ecommerce-heading" className="mt-5 font-display text-xl font-semibold text-ink">
            E-commerce
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">The existing analysis workspace.</p>
          <Link to="/app" className="btn-primary mt-6">
            Open workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        <section aria-labelledby="industry-freight-heading" className="card p-6 sm:p-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-[9px] bg-accent-soft text-accent-ink">
            <Ship className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="industry-freight-heading" className="mt-5 font-display text-xl font-semibold text-ink">
            Freight forwarding preview
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Prototype · 12 sample jobs · data stays in this browser.
          </p>
          <Link to="/app/freight" className="btn-secondary mt-6">
            Open preview <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
