import type { Dispatch } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { FreightRunResult } from '../../../freight/index';
import {
  FREIGHT_RUN_STATUS_LABELS,
  formatFreightDate,
  formatFreightPaisa,
} from '../freightFormat';
import type { FreightAction, FreightState } from '../freightState';
import { FreightStatusBadge } from './FreightPresentation';
import { FreightDashboardCompleteness } from './FreightDashboardCompleteness';
import { FreightFindingMix } from './FreightFindingMix';
import { FreightKpiStrip } from './FreightKpiCard';
import { FreightProfitComparison } from './FreightProfitComparison';
import { FreightVarianceChart } from './FreightVarianceChart';

export function FreightDashboardOverview({
  state,
  result,
  dispatch,
}: {
  state: FreightState;
  result: FreightRunResult;
  dispatch: Dispatch<FreightAction>;
}) {
  return (
    <section aria-labelledby="freight-dashboard-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 id="freight-dashboard-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
            Freight financial overview
          </h2>
          <p className="mt-1 text-sm text-muted">
            Recorded figures · analysis date {formatFreightDate(result.cutoff)}
          </p>
        </div>
        <FreightStatusBadge tone={result.status === 'PARTIAL_DATA' ? 'warning' : 'success'}>
          {FREIGHT_RUN_STATUS_LABELS[result.status]}
        </FreightStatusBadge>
      </div>

      <FreightKpiStrip result={result} />
      <p className="mt-3 text-sm text-muted">
        Figures come only from records accepted in this analysis. Review items are candidates, not
        confirmed losses.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <FreightProfitComparison result={result} />
        <FreightDashboardCompleteness result={result} dispatch={dispatch} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <FreightVarianceChart result={result} dispatch={dispatch} />
        <FreightFindingMix
          result={result}
          dispatch={dispatch}
          selectedCategory={state.findingCategory}
        />
        <section aria-labelledby="freight-balances-heading" className="card p-4 sm:p-5">
          <h3 id="freight-balances-heading" className="font-display text-base font-semibold text-ink">
            Balances still to settle
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted">Still to collect from customers</dt>
              <dd className="money font-semibold text-ink">
                {formatFreightPaisa(result.dashboard.receivablesPaisa)}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted">Still to pay suppliers</dt>
              <dd className="money font-semibold text-ink">
                {formatFreightPaisa(result.dashboard.payablesPaisa)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted">Invoice balance · not a loss.</p>
        </section>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/app/freight/jobs" className="btn-text">
          Review jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link to="/app/freight/findings" className="btn-text">
          View review items <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
