import { SampleFindingsTable } from './SampleFindingsTable';
import { Link } from 'react-router-dom';
import { sampleReportNotice } from '../data/sampleReport';

export function ProductDemoSection() {
  return (
    <section id="demo" aria-labelledby="demo-preview-heading" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">Product demonstration</p>
            <h2 id="demo-preview-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Open a report. Follow a finding back to its source.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Each group total appears alongside one example from the source files.
            </p>

            <Link
              to="/demo"
              className="mt-7 inline-flex min-h-11 items-center justify-center rounded-md action-fill px-5 text-sm font-semibold"
            >
              Explore sample report
            </Link>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold text-ink">Sample findings by source row</h3>
            <SampleFindingsTable />
            <p className="mt-4 text-xs leading-relaxed text-muted">{sampleReportNotice}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
