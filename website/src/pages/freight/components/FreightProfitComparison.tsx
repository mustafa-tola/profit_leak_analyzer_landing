import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { FreightRunResult } from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import { formatFreightPaisa } from '../freightFormat';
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
  const isNegative = BigInt(value.amount) < 0n;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className={`money text-sm font-semibold ${isNegative ? 'text-danger' : 'text-ink'}`}>
          {value.display}
        </span>
      </div>
      <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
        <span
          className={`absolute inset-y-0 start-0 rounded-full ${tone}`}
          style={{ width: `${Math.min(Math.max(value.widthPercent, 0), 100)}%` }}
        />
      </div>
    </div>
  );
}

export function FreightProfitComparison({ result }: { result: FreightRunResult }) {
  const t = useTranslation();
  const view = buildComparison(result.dashboard, t);

  const netAmount = BigInt(view.netVariancePaisa);
  const netTone =
    netAmount < 0n ? 'text-danger' : netAmount > 0n ? 'text-accent-ink' : 'text-muted';

  return (
    <section aria-labelledby="freight-comparison-heading" className="card p-4 sm:p-5">
      <h3 id="freight-comparison-heading" className="font-display text-base font-semibold text-ink">
        {view.title}
      </h3>
      <p className="mt-1 text-sm text-muted">
        {t('freight.dashboard.comparison.subtitle', { count: result.dashboard.comparableJobCount })}
      </p>

      {view.empty ? (
        <div className="mt-4">
          <EmptyState
            title={t('freight.dashboard.comparison.emptyTitle')}
            description={t('freight.dashboard.comparison.emptyDescription')}
            action={
              <Link to="/app/freight/jobs" className="btn-text">
                {t('freight.dashboard.comparison.reviewJobs')}
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3">
            <ComparisonBar
              label={t('freight.dashboard.comparison.expectedGrossProfit')}
              value={view.expected}
              tone="bg-ink"
            />
            <ComparisonBar
              label={t('freight.dashboard.comparison.recordedGrossProfit')}
              value={view.recorded}
              tone={BigInt(view.recorded.amount) < 0n ? 'bg-danger' : 'bg-accent-ink'}
            />
          </div>
          <p className="mt-1 text-[11px] text-muted">{t('freight.dashboard.comparison.scaleNote')}</p>
          <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-sm sm:grid-cols-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted" title={t('freight.dashboard.comparison.netVarianceTitle')}>
                {t('freight.dashboard.kpi.netVariance')}
              </dt>
              <dd className={`money font-semibold ${netTone}`}>
                {formatFreightPaisa(view.netVariancePaisa)}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted">{t('freight.dashboard.comparison.grossAdverse')}</dt>
              <dd className="money font-semibold text-danger">
                {formatFreightPaisa(view.grossAdverseVariancePaisa)}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted">{t('freight.dashboard.comparison.favourableVariance')}</dt>
              <dd className="money font-semibold text-accent-ink">
                {formatFreightPaisa(view.favourableVariancePaisa)}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 sm:col-span-2">
              <dt className="text-muted">{t('freight.dashboard.comparison.portfolioRevenueCost')}</dt>
              <dd className="money font-semibold text-ink">
                {view.revenueDisplay} / {view.directCostDisplay}
              </dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}
