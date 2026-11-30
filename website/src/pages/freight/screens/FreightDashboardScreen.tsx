import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, ListChecks } from 'lucide-react';
import { EmptyState } from '../../../components/ui/EmptyState';
import {
  FREIGHT_RELIABILITY_LABELS,
  FREIGHT_RUN_STATUS_LABELS,
  formatFreightDate,
  formatFreightPaisa,
} from '../freightFormat';
import {
  FreightPreviousResultCard,
  FreightPrototypeLabel,
  FreightStateNotice,
  FreightStatusBadge,
} from '../components/FreightPresentation';
import type { FreightState } from '../freightState';

export function FreightDashboardScreen({ state }: { state: FreightState }) {
  const result = state.lastValidResult;

  return (
    <div className="space-y-6">
      <FreightPrototypeLabel />
      <FreightStateNotice state={state} />

      {state.blocked !== null && result !== null && <FreightPreviousResultCard result={result} />}

      {result === null ? (
        !state.loading && state.blocked === null ? (
          <EmptyState
            title="No analysis yet"
            description="Load freight data and run the checks to see the dashboard."
            action={
              <Link to="/app/freight/import" className="btn-secondary">
                Go to import
              </Link>
            }
          />
        ) : null
      ) : (
        <>
          <section aria-labelledby="freight-dashboard-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 id="freight-dashboard-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
                  Freight financial overview
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Recorded figures from the analysis dated {formatFreightDate(result.cutoff)}.
                </p>
              </div>
              <FreightStatusBadge tone={result.status === 'PARTIAL_DATA' ? 'warning' : 'success'}>
                {FREIGHT_RUN_STATUS_LABELS[result.status]}
              </FreightStatusBadge>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-stretch">
              <div className="card p-5 sm:p-6">
                <p className="text-sm font-semibold text-muted">Gross adverse variance</p>
                <p className="money mt-2 text-3xl font-semibold tracking-tight text-ink">
                  {formatFreightPaisa(result.dashboard.grossAdverseVarianceComparablePaisa)}
                </p>
                <p className="mt-2 text-sm text-muted">
                  Across {result.dashboard.comparableJobCount} of {result.dashboard.jobCount} jobs
                </p>
                <p className="money mt-1 text-sm text-ink">
                  Net variance for the same jobs:{' '}
                  {formatFreightPaisa(result.dashboard.netVarianceComparablePaisa)}
                </p>
                <p className="mt-3 text-xs text-muted">
                  Gross adverse variance adds only unfavourable job differences. It is not a confirmed loss.
                </p>
              </div>

              <aside aria-label="Data completeness" className="card border-l-4 border-l-accent p-5 sm:p-6">
                <h3 className="font-display text-base font-semibold text-ink">Data completeness</h3>
                <p className="mt-2 text-sm text-ink">
                  {result.jobs.filter((job) => Object.values(job.reliability).every((value) => value === 'RELIABLE')).length}{' '}
                  of {result.jobs.length} jobs have complete records.
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-muted">Revenue records</dt>
                    <dd className="font-medium text-ink">
                      {FREIGHT_RELIABILITY_LABELS[
                        result.jobs.some((job) => job.reliability.revenue === 'PARTIAL')
                          ? 'PARTIAL'
                          : result.jobs.some((job) => job.reliability.revenue === 'UNKNOWN')
                            ? 'UNKNOWN'
                            : 'RELIABLE'
                      ]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Cost records</dt>
                    <dd className="font-medium text-ink">
                      {FREIGHT_RELIABILITY_LABELS[
                        result.jobs.some((job) => job.reliability.cost === 'PARTIAL')
                          ? 'PARTIAL'
                          : result.jobs.some((job) => job.reliability.cost === 'UNKNOWN')
                            ? 'UNKNOWN'
                            : 'RELIABLE'
                      ]}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 text-xs text-muted">
                  Jobs with missing records are labelled provisional in the job list.
                </p>
              </aside>
            </div>
          </section>

          <section aria-labelledby="freight-recorded-heading" className="card p-5 sm:p-6">
            <h2 id="freight-recorded-heading" className="font-display text-lg font-semibold text-ink">
              Recorded figures
            </h2>
            <dl className="mt-4 divide-y divide-line/60">
              {[
                { label: 'Billed revenue', value: result.dashboard.recordedRevenuePaisa },
                { label: 'Recorded expenses', value: result.dashboard.recordedDirectCostPaisa },
                { label: 'Recorded gross profit', value: result.dashboard.recordedGrossProfitPaisa },
              ].map((metric) => (
                <div key={metric.label} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                  <dt className="text-sm text-muted">{metric.label}</dt>
                  <dd className="money text-sm font-semibold text-ink">{formatFreightPaisa(metric.value)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-label="Outstanding balances" className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Info className="h-4 w-4 text-muted" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-ink">Balances still to settle</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted">Still to collect from customers</p>
                <p className="money mt-1 text-lg font-semibold text-ink">
                  {formatFreightPaisa(result.dashboard.receivablesPaisa)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">Still to pay suppliers</p>
                <p className="money mt-1 text-lg font-semibold text-ink">
                  {formatFreightPaisa(result.dashboard.payablesPaisa)}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">
              These are invoice balances, not losses or profit adjustments.
            </p>
          </section>

          <section aria-labelledby="freight-review-summary-heading" className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <ListChecks className="h-4 w-4 text-muted" aria-hidden="true" />
              <h2 id="freight-review-summary-heading" className="font-display text-lg font-semibold text-ink">
                Review items to check
              </h2>
              <FreightStatusBadge tone="warning">Candidates for review</FreightStatusBadge>
            </div>
            <p className="mt-3 text-sm text-ink">
              Review items to check — <span className="font-semibold text-ink">{result.dashboard.findingCount}</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              These are items for a person to check. They are not a leakage total or a confirmed loss.
            </p>
          </section>

          <section aria-labelledby="freight-comparable-heading" className="card p-5 sm:p-6">
            <h2 id="freight-comparable-heading" className="font-display text-lg font-semibold text-ink">
              Expected vs recorded profit
            </h2>
            <p className="mt-1 text-sm text-muted">
              The same {result.dashboard.comparableJobCount} comparable jobs are used for both figures.
            </p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[9px] bg-canvas p-4">
                <dt className="text-sm text-muted">Expected gross profit</dt>
                <dd className="money mt-1 text-base font-semibold text-ink">
                  {formatFreightPaisa(result.dashboard.expectedGrossProfitComparablePaisa)}
                </dd>
              </div>
              <div className="rounded-[9px] bg-canvas p-4">
                <dt className="text-sm text-muted">Recorded gross profit</dt>
                <dd className="money mt-1 text-base font-semibold text-ink">
                  {formatFreightPaisa(result.dashboard.recordedGrossProfitComparablePaisa)}
                </dd>
              </div>
            </dl>
          </section>

          <div className="flex flex-wrap gap-3">
            <Link to="/app/freight/jobs" className="btn-secondary">
              Review jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/app/freight/findings" className="btn-secondary">
              View review items <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <details className="card p-5 sm:p-6">
            <summary className="cursor-pointer text-sm font-semibold text-ink">Audit details</summary>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Analysis date</dt>
                <dd className="text-ink">{formatFreightDate(result.cutoff)}</dd>
              </div>
              <div>
                <dt className="text-muted">Status</dt>
                <dd className="text-ink">{FREIGHT_RUN_STATUS_LABELS[result.status]}</dd>
              </div>
              <div>
                <dt className="text-muted">Jobs accepted</dt>
                <dd className="text-ink">{result.rowCounts.jobs.accepted}</dd>
              </div>
              <div>
                <dt className="text-muted">Data checks</dt>
                <dd className="text-ink">{result.diagnostics.length}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Figures come only from records accepted in this analysis.
            </p>
          </details>
        </>
      )}
    </div>
  );
}
