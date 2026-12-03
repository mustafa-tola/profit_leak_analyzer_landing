import type { Dispatch } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/ui/EmptyState';
import { FreightDashboardOverview } from '../components/FreightDashboardOverview';
import {
  FreightPreviousResultCard,
  FreightStateNotice,
} from '../components/FreightPresentation';
import type { FreightAction, FreightState } from '../freightState';

export function FreightDashboardScreen({
  state,
  dispatch,
  onExploreSample,
}: {
  state: FreightState;
  dispatch: Dispatch<FreightAction>;
  onExploreSample: () => void;
}) {
  const result = state.lastValidResult;

  return (
    <div className="space-y-4 sm:space-y-5">
      <FreightStateNotice state={state} />

      {state.blocked !== null && result !== null && <FreightPreviousResultCard result={result} />}

      {result === null ? (
        !state.loading && state.blocked === null ? (
          <EmptyState
            title="No analysis yet"
            description="Explore sample freight data to see the dashboard, or import your own CSV files."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="btn-primary" onClick={onExploreSample}>
                  Explore sample data
                </button>
                <Link to="/app/freight/import" className="btn-secondary">
                  Import CSV files
                </Link>
              </div>
            }
          />
        ) : null
      ) : (
        <FreightDashboardOverview state={state} result={result} dispatch={dispatch} />
      )}
    </div>
  );
}
