import type { Dispatch } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { FreightRunResult } from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import {
  formatFreightDate,
  formatFreightPaisa,
  freightRunStatusLabel,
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
  const t = useTranslation();
  return (
    <section aria-labelledby="freight-dashboard-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 id="freight-dashboard-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
            {t('freight.dashboard.title')}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {t('freight.dashboard.subtitle', { date: formatFreightDate(result.cutoff, { translate: t }) })}
          </p>
        </div>
        <FreightStatusBadge tone={result.status === 'PARTIAL_DATA' ? 'warning' : 'success'}>
          {freightRunStatusLabel(result.status, t)}
        </FreightStatusBadge>
      </div>

      <FreightKpiStrip result={result} />
      <p className="mt-3 text-sm text-muted">{t('freight.dashboard.recordedNote')}</p>

      <section aria-labelledby="freight-balances-heading" className="card mt-4 p-4 sm:p-5">
        <h3 id="freight-balances-heading" className="font-display font-semibold text-ink">
          {t('freight.dashboard.balancesHeading')}
        </h3>
        <dl className="mt-2 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">{t('freight.dashboard.receivables')}</dt>
            <dd className="money font-semibold text-ink">{formatFreightPaisa(result.dashboard.receivablesPaisa)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">{t('freight.dashboard.payables')}</dt>
            <dd className="money font-semibold text-ink">{formatFreightPaisa(result.dashboard.payablesPaisa)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-sm text-muted">
          {result.status === 'PARTIAL_DATA'
            ? t('freight.dashboard.balancesPartial')
            : t('freight.dashboard.balancesComplete')}
        </p>
      </section>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <FreightProfitComparison result={result} />
        <FreightDashboardCompleteness result={result} dispatch={dispatch} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <FreightVarianceChart result={result} dispatch={dispatch} />
        <FreightFindingMix
          result={result}
          dispatch={dispatch}
          selectedCategory={state.findingCategory}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/app/freight/jobs" className="btn-text">
          {t('freight.dashboard.reviewJobs')} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
        <Link to="/app/freight/findings" className="btn-text">
          {t('freight.dashboard.viewReviewItems')} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
