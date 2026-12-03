import type { Dispatch } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { FreightRunResult } from '../../../freight/index';
import type { FreightAction } from '../freightState';
import { formatFreightPaisa } from '../freightFormat';
import { FreightFinancialSignal } from './FreightFinancialSignal';
import { FreightStatusBadge } from './FreightPresentation';
import { buildVarianceItems, type VarianceItem } from './freightDashboardPresentation';

function DirectionSignal({ item }: { item: VarianceItem }) {
  if (item.direction === 'below') {
    return (
      <FreightFinancialSignal kind="down" tone="error">
        Below baseline
      </FreightFinancialSignal>
    );
  }
  if (item.direction === 'above') {
    return (
      <FreightFinancialSignal kind="up" tone="success">
        Above baseline
      </FreightFinancialSignal>
    );
  }
  return (
    <FreightFinancialSignal kind="flat" tone="info">
      On baseline
    </FreightFinancialSignal>
  );
}

export function FreightVarianceChart({
  result,
  dispatch,
}: {
  result: FreightRunResult;
  dispatch: Dispatch<FreightAction>;
}) {
  const navigate = useNavigate();
  const view = buildVarianceItems(result);
  const tone = (direction: VarianceItem['direction']) =>
    direction === 'below' ? 'bg-danger' : direction === 'above' ? 'bg-accent' : 'bg-subtle';

  return (
    <section aria-labelledby="freight-variance-heading" className="card p-4 sm:p-5">
      <h3 id="freight-variance-heading" className="font-display text-base font-semibold text-ink">
        {view.comparableCount === 0
          ? 'No jobs can be compared in this analysis.'
          : `${view.belowCount} of ${view.comparableCount} comparable ${view.comparableCount === 1 ? 'job' : 'jobs'} performed below the approved baseline`}
      </h3>
      <p className="mt-1 text-sm text-muted">
        Largest differences first · common symmetric scale · zero line at center
      </p>

      {view.items.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No jobs can be compared in this analysis."
            description="An approved baseline and complete revenue and cost records are needed."
          />
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-3">
            {view.items.map((item) => (
              <li key={item.jobId} className="rounded-[9px] border border-line bg-canvas p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'SELECT_JOB', jobId: item.jobId });
                      navigate('/app/freight/jobs');
                    }}
                    className="min-h-11 rounded text-left text-sm font-semibold text-accent-ink underline-offset-4 hover:underline"
                  >
                    {item.jobId}
                  </button>
                  {item.provisional && (
                    <FreightStatusBadge tone="warning">Provisional figures</FreightStatusBadge>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <DirectionSignal item={item} />
                  <span className="money text-sm font-semibold text-ink">
                    {formatFreightPaisa(item.amount)}
                  </span>
                </div>
                <div
                  className="relative mt-2 h-2 overflow-hidden rounded-full bg-surface"
                  aria-hidden="true"
                >
                  <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
                  {item.direction !== 'on' && (
                    <span
                      className={`absolute inset-y-0 max-w-[50%] rounded-full ${tone(item.direction)}`}
                      style={{
                        width: `${Math.min(item.widthPercent, 50)}%`,
                        ...(item.direction === 'above'
                          ? { left: '50%' }
                          : { right: '50%' }),
                      }}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
          {view.comparableCount > view.items.length && (
            <Link to="/app/freight/jobs" className="btn-text mt-3">
              See all {view.comparableCount} jobs
            </Link>
          )}
        </>
      )}
    </section>
  );
}
