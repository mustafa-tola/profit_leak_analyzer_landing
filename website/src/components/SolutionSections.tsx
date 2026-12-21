import { Link } from 'react-router-dom';
import { ecommerceSettlementSample, freightSample, reportTotals } from '../data/sampleReport';

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{children}</p>;
}

export function EcommerceSolution() {
  return (
    <section id="industries" aria-labelledby="ecommerce-heading" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-16">
          <div>
            <SectionLabel>E-commerce sellers</SectionLabel>
            <h2 id="ecommerce-heading" className="mt-4 max-w-lg font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Match courier settlements to the orders you shipped.
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-muted">
              Upload orders, shipments, and settlement files. Marginovia shows which payments arrived, which are still outstanding, and which charges need a second look.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/demo"
                className="inline-flex min-h-11 items-center justify-center rounded-md action-fill px-5 text-sm font-semibold"
              >
                View sample report
              </Link>
              <p className="text-sm text-muted">Available by invitation.</p>
            </div>
          </div>

          <div className="min-w-0 border-t border-line pt-6 lg:border-t-0 lg:pt-0">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-ink">Sample settlement summary</p>
              <p className="text-xs text-muted">September 2026, synthetic data</p>
            </div>
            <table className="mt-5 w-full border-collapse text-left text-sm">
              <caption className="sr-only">Sample e-commerce settlement amounts by status</caption>
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-[0.12em] text-muted">
                  <th scope="col" className="py-3 pr-4 font-semibold">Status</th>
                  <th scope="col" className="py-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ecommerceSettlementSample.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="py-3 pr-4 font-normal text-ink">
                      <span className="flex items-center gap-2">
                        <span>{row.label}</span>
                        {row.state === 'provisional' ? <span className="text-[11px] text-muted">Needs review</span> : null}
                      </span>
                    </th>
                    <td className="py-3 text-right tabular-nums text-ink">{row.amount}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line">
                  <th scope="row" className="py-4 pr-4 text-sm font-semibold text-ink">Total expected</th>
                  <td className="py-4 text-right text-sm font-semibold tabular-nums text-ink">{reportTotals.expected}</td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-4 text-xs leading-6 text-muted">
              "Needs review" means the amount does not match the records yet. It is not a confirmed loss.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FreightSolution() {
  return (
    <section id="freight" aria-labelledby="freight-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-16">
          <div>
            <SectionLabel>Freight forwarders</SectionLabel>
            <h2 id="freight-heading" className="mt-4 max-w-lg font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              See margin by job before the month closes.
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-muted">
              Compare approved and recorded revenue and cost for each job. The preview also shows customer and supplier balances from the same sample records.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/app/freight"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Open freight preview
              </Link>
              <p className="text-sm text-muted">Preview uses sample data only.</p>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
              <p className="text-sm font-semibold text-ink">Sample job summary</p>
              <p className="text-xs text-muted">{freightSample.comparableJobs} of {freightSample.jobs} jobs have comparable records</p>
            </div>
            <dl className="divide-y divide-line">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
                <dt className="text-sm text-muted">Expected gross profit</dt>
                <dd className="text-sm font-semibold tabular-nums text-ink">{freightSample.expectedGrossProfit}</dd>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
                <dt className="text-sm text-muted">Recorded gross profit</dt>
                <dd className="text-sm font-semibold tabular-nums text-ink">{freightSample.recordedGrossProfit}</dd>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
                <dt className="text-sm text-muted">Difference to review</dt>
                <dd className="text-sm font-semibold tabular-nums text-ink">{freightSample.netVariance}</dd>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
                <dt className="text-sm text-muted">Receivables / payables</dt>
                <dd className="text-sm font-semibold tabular-nums text-ink">{freightSample.receivables} / {freightSample.payables}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-6 text-muted">
              Profit figures use comparable jobs only. Receivables and payables include all 12 sample jobs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
