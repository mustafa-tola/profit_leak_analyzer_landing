import { SampleFindingsTable } from '../components/SampleFindingsTable';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { reportTotals, freightSample, sampleReportNotice } from '../data/sampleReport';

type ChartLayerType = typeof import('../components/dashboard/ChartLayer').ChartLayer;

export function DemoPage({ isDark }: { isDark: boolean }) {
  const [Layer, setLayer] = useState<ChartLayerType>();
  const [chartError, setChartError] = useState(false);

  useEffect(() => {
    let active = true;
    import('../components/dashboard/ChartLayer').then(
      (module) => { if (active) setLayer(() => module.ChartLayer); },
      () => { if (active) setChartError(true); },
    );
    return () => { active = false; };
  }, []);

  return (
    <main className="marketing-home">
      <section aria-labelledby="demo-heading" className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
              September 2026 · Synthetic data
            </p>
            <h1 id="demo-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Sample reconciliation report
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
              A walkthrough of the e-commerce workspace using synthetic September 2026 data. Expected amounts, verified
              payments, outstanding balances and provisional findings are shown together, with the sample source rows
              behind each flagged item.
            </p>
            <p className="mt-4 max-w-3xl border-l-2 border-warn pl-4 text-sm leading-relaxed text-muted">
              {sampleReportNotice}
            </p>
          </div>
          <div id="sample-summary" className="w-full max-w-lg bg-surface p-4 sm:p-7">
            <h2 className="text-base font-semibold text-ink">September 2026 &middot; Sample settlements</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line text-base tabular-nums sm:text-xl">
              {[
                ['Expected', reportTotals.expected],
                ['Settled', reportTotals.settled],
                ['Outstanding', reportTotals.outstanding],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <dt className="text-muted">{label}</dt>
                  <dd className={label === 'Settled' ? 'font-semibold text-accent-ink' : 'font-semibold text-ink'}>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex flex-wrap justify-between gap-2 text-base font-semibold text-warn">
              Provisional discrepancies <span className="tabular-nums">{reportTotals.provisional}</span>
            </p>
            <p className="mt-1 text-sm text-muted">Included in outstanding balances. Subject to review.</p>
          </div>
        </div>
      </section>

      <section aria-label="Sample e-commerce dashboard" className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
          <DashboardLayout
            isDark={isDark}
            Layer={Layer}
            status={chartError ? 'Chart unavailable. Tabular figures remain visible.' : Layer ? undefined : 'Loading chart...'}
            screenshotId="sample-report"
            findingsId="sample-findings"
          />
        </div>
      </section>

      <section aria-labelledby="demo-trace-heading" className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <h2 id="demo-trace-heading" className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            How to read a finding
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Each row below maps a provisional finding to its synthetic source reference. No real customer, order or
            settlement record is included.
          </p>
          <SampleFindingsTable />
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Each reference identifies one example in a group. The amount covers the full group and remains provisional.
          </p>
        </div>
      </section>

      <section aria-labelledby="demo-freight-heading">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <h2 id="demo-freight-heading" className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Freight figures are preview-only
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            The freight workflow uses a separate set of sample jobs. Its figures are shown here for method comparison,
            not as part of the e-commerce settlement cohort above.
          </p>
          <dl className="mt-7 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Fixture', freightSample.fixture],
              ['Status', freightSample.status],
              ['Comparable jobs', `${freightSample.comparableJobs} of ${freightSample.jobs}`],
              ['Net variance', freightSample.netVariance],
            ].map(([label, value]) => (
              <div key={label} className="bg-surface px-5 py-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-2 font-semibold tabular-nums text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted">
            <Link to="/" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
              Return to the homepage
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
