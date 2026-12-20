import { Link } from 'react-router-dom';
import { ecommerceSettlementSample, freightSample, reportTotals } from '../data/sampleReport';

function StateLabel({ children, tone = 'verified' }: { children: React.ReactNode; tone?: 'verified' | 'provisional' }) {
  return (
    <span className={`text-xs font-semibold ${tone === 'verified' ? 'text-accent-ink' : 'text-warn'}`}>{children}</span>
  );
}

export function EcommerceSolution() {
  return (
    <section id="industries" aria-labelledby="ecommerce-heading" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">E-commerce sellers</p>
              <StateLabel>Available</StateLabel>
            </div>
            <h2 id="ecommerce-heading" className="mt-5 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              From checkout to settlement, in one ledger
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              Upload orders, shipments and courier settlements. Marginovia matches them, separates verified cash from
              amounts still outstanding, and flags exceptions with references back to source rows.
            </p>
            <Link
              to="/demo"
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md action-fill px-5 text-sm font-semibold"
            >
              Explore sample report
            </Link>
            <p className="mt-4 text-xs text-muted">Invitation-only onboarding · no portal logins required.</p>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">Sample settlements, September 2026</p>
            <table className="mt-4 w-full border-collapse text-left text-sm">
              <caption className="sr-only">Sample e-commerce settlement amounts by status</caption>
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                  <th scope="col" className="py-3 font-semibold">Status</th>
                  <th scope="col" className="py-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ecommerceSettlementSample.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="py-2.5 sm:py-4 font-medium text-ink">
                      {row.label}
                      {row.state === 'provisional' ? <span className="ml-2 text-xs text-warn">provisional</span> : null}
                    </th>
                    <td className="py-2.5 sm:py-4 text-right font-semibold tabular-nums text-ink">{row.amount}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line">
                  <th scope="row" className="py-2.5 sm:py-4 text-sm font-semibold text-ink">Total expected settlements</th>
                  <td className="py-2.5 sm:py-4 text-right text-sm font-semibold tabular-nums text-ink">{reportTotals.expected}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FreightSolution() {
  return (
    <section id="freight" aria-labelledby="freight-heading" className="bg-navy text-white">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300">Freight forwarding</p>
              <span className="text-xs font-semibold text-amber-300">Preview · sample data</span>
            </div>
            <h2 id="freight-heading" className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              See where a job made — or lost — its margin
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200">
              The freight workflow compares approved and recorded revenue and cost per job, then shows customer and
              supplier balances. It currently runs on a built-in fictional fixture, not live customer files.
            </p>
            <Link
              to="/app/freight"
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Open freight preview
            </Link>
            <p className="mt-4 text-xs text-slate-300">Partial data · {freightSample.comparableJobs} of {freightSample.jobs} jobs have comparable records.</p>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/20 pb-4">
              <p className="text-sm font-semibold">Comparable jobs · {freightSample.comparableJobs} of {freightSample.jobs}</p>
              <p className="text-xs text-slate-300">{freightSample.findingCount} findings · provisional</p>
            </div>
            <dl className="grid gap-px bg-white/15 sm:grid-cols-2">
              <div className="bg-navy px-5 py-6">
                <dt className="text-xs text-slate-300">Expected gross profit</dt>
                <dd className="mt-2 text-2xl font-semibold tabular-nums">{freightSample.expectedGrossProfit}</dd>
              </div>
              <div className="bg-navy px-5 py-6">
                <dt className="text-xs text-slate-300">Recorded gross profit</dt>
                <dd className="mt-2 text-2xl font-semibold tabular-nums">{freightSample.recordedGrossProfit}</dd>
              </div>
              <div className="bg-navy px-5 py-6">
                <dt className="text-xs text-slate-300">Net variance</dt>
                <dd className="mt-2 text-2xl font-semibold tabular-nums text-amber-300">{freightSample.netVariance}</dd>
              </div>
              <div className="bg-navy px-5 py-6">
                <dt className="text-xs text-slate-300">Receivables / payables</dt>
                <dd className="mt-2 text-lg font-semibold tabular-nums">
                  {freightSample.receivables} <span className="text-slate-300">/</span> {freightSample.payables}
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-slate-300">
              Sample profit figures cover comparable jobs only. Receivables and payables cover all 12 jobs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
