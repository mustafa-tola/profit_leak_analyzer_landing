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
}: {
  state: FreightState;
  dispatch: Dispatch<FreightAction>;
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
            description="Load freight data and run the checks to see the dashboard."
            action={
              <Link to="/app/freight/import" className="btn-secondary">
                Go to import
              </Link>
            }
          />
        ) : null
      ) : (
        <FreightDashboardOverview state={state} result={result} dispatch={dispatch} />
      )}
    </div>
  );
}
