import { Link } from 'react-router-dom';
import { ArrowRight, Package, Ship } from 'lucide-react';
import { SampleBadge } from '../components/SampleBadge';

export function IndustriesPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Choose your workspace
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
        Use the seller workspace for COD reconciliation, or try the freight preview with sample data.
        Each keeps its own results separate.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section
          aria-labelledby="industry-ecommerce-heading"
          className="card flex flex-col p-5 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
            Available now
          </p>
          <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-[9px] bg-accent-soft text-accent-ink">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="industry-ecommerce-heading" className="mt-4 font-display text-xl font-semibold text-ink">
            E-commerce reconciliation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Review expected COD amounts, recorded payments, outstanding balances and items that need
            a person to check.
          </p>
          <Link to="/app" className="btn-primary mt-auto w-fit">
            Open seller workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        <section
          aria-labelledby="industry-freight-heading"
          className="card flex flex-col p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <SampleBadge label="Preview · sample data only" />
          </div>
          <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-[9px] bg-accent-soft text-accent-ink">
            <Ship className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="industry-freight-heading" className="mt-4 font-display text-xl font-semibold text-ink">
            Freight forwarding preview
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Try sample freight jobs to see profit differences and review items. This is a preview, not
            a live freight connection.
          </p>
          <Link to="/app/freight" className="btn-secondary mt-auto w-fit">
            Open freight preview <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
