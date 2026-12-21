import { Link } from 'react-router-dom';
import { SampleFindingsTable } from './SampleFindingsTable';
import { sampleReportNotice } from '../data/sampleReport';

export function ProductDemoSection() {
  return (
    <section id="demo" aria-labelledby="demo-preview-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Sample report</p>
            <h2 id="demo-preview-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Follow a difference back to the source row.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              The sample report shows the amount, the reason it was flagged, and the row reference behind it. You can open the full report without signing in.
            </p>
            <Link
              to="/demo"
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md action-fill px-5 text-sm font-semibold"
            >
              View sample report
            </Link>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
              <h3 className="font-display text-xl font-semibold tracking-tight text-ink">Findings in the sample report</h3>
              <p className="text-xs text-muted">Synthetic source references</p>
            </div>
            <SampleFindingsTable />
            <p className="mt-4 text-xs leading-6 text-muted">{sampleReportNotice}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
