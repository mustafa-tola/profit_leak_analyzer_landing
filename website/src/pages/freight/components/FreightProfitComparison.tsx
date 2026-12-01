import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { FreightRunResult } from '../../../freight/index';
import { buildComparison, type ComparisonValueView } from './freightDashboardPresentation';

function ComparisonBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: ComparisonValueView;
  tone: string;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="money text-sm font-semibold text-ink">{value.display}</span>
      </div>
      <div className="relative mt-2 h-2 rounded-full bg-canvas" aria-hidden="true">
        <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
        <span
          className={`absolute inset-y-0 rounded-full ${tone}`}
          style={{
            width: `${value.widthPercent}%`,
            left: value.side === 'right' ? '50%' : undefined,
            right: value.side === 'left' ? '50%' : undefined,
          }}
        />
      </div>
    </div>
  );
}

export function FreightProfitComparison({ result }: { result: FreightRunResult }) {
  const view = buildComparison(result.dashboard);

  return (
    <section aria-labelledby="freight-comparison-heading" className="card p-4 sm:p-5">
      <h3 id="freight-comparison-heading" className="font-display text-base font-semibold text-ink">
        {view.title}
      </h3>
      <p className="mt-1 text-sm text-muted">
        Expected vs recorded gross profit · {result.dashboard.comparableJobCount} jobs that can be compared
      </p>

      {view.empty ? (
        <div className="mt-4">
          <EmptyState
            title="No jobs can be compared in this analysis."
            description="An approved baseline and complete revenue and cost records are needed."
            action={
              <Link to="/app/freight/jobs" className="btn-text">
                Review jobs
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3">
            <ComparisonBar label="Expected" value={view.expected} tone="bg-ink" />
            <ComparisonBar label="Recorded" value={view.recorded} tone="bg-muted" />
          </div>
          <p className="mt-1 text-center text-[11px] text-muted">No difference</p>
          <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-sm sm:grid-cols-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted">Billed revenue</dt>
              <dd className="money font-semibold text-ink">{view.revenueDisplay}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted">Recorded direct cost</dt>
              <dd className="money font-semibold text-ink">{view.directCostDisplay}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}
