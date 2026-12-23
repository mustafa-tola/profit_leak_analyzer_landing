import { Link } from 'react-router-dom';
import { SampleFindingsTable } from './SampleFindingsTable';

export function ProductDemoSection() {
  return (
    <section id="demo" aria-labelledby="demo-preview-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Sample report</p>
            <h2 id="demo-preview-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              See the problem and the source row.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              Each finding shows the amount, why it was flagged, and where it came from.{' '}
              <Link to="/demo" className="font-medium text-accent-ink underline decoration-line underline-offset-4 hover:text-ink">Open the full sample report</Link>.
            </p>
            <p className="mt-4 text-xs leading-6 text-muted">Figures are examples. Flagged items need review before action.</p>
          </div>

          <div className="min-w-0">
            <div className="border-b border-line pb-4">
              <h3 className="font-display text-xl font-semibold tracking-tight text-ink">Example findings</h3>
            </div>
            <SampleFindingsTable />
          </div>
        </div>
      </div>
    </section>
  );
}
