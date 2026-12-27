import type { Dispatch } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { FreightRunResult } from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import type { FreightAction } from '../freightState';
import { formatFreightPaisa } from '../freightFormat';
import { FreightFinancialSignal } from './FreightFinancialSignal';
import { FreightStatusBadge } from './FreightPresentation';
import { buildVarianceItems, type VarianceItem } from './freightDashboardPresentation';

function DirectionSignal({ item, label }: { item: VarianceItem; label: string }) {
  if (item.direction === 'below') {
    return (
      <FreightFinancialSignal kind="down" tone="error">
        {label}
      </FreightFinancialSignal>
    );
  }
  if (item.direction === 'above') {
    return (
      <FreightFinancialSignal kind="up" tone="success">
        {label}
      </FreightFinancialSignal>
    );
  }
  return (
    <FreightFinancialSignal kind="flat" tone="info">
      {label}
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
  const t = useTranslation();
  const navigate = useNavigate();
  const view = buildVarianceItems(result);
  const tone = (direction: VarianceItem['direction']) =>
    direction === 'below' ? 'bg-danger' : direction === 'above' ? 'bg-accent' : 'bg-subtle';
  const directionLabel = (direction: VarianceItem['direction']) =>
    direction === 'below'
      ? t('freight.dashboard.variance.belowBaseline')
      : direction === 'above'
        ? t('freight.dashboard.variance.aboveBaseline')
        : t('freight.dashboard.variance.onBaseline');

  return (
    <section aria-labelledby="freight-variance-heading" className="card p-4 sm:p-5">
      <h3 id="freight-variance-heading" className="font-display text-base font-semibold text-ink">
        {view.comparableCount === 0
          ? t('freight.dashboard.variance.emptyTitle')
          : view.comparableCount === 1
            ? t('freight.dashboard.variance.headingSingular', {
                below: view.belowCount,
                total: view.comparableCount,
              })
            : t('freight.dashboard.variance.headingPlural', {
                below: view.belowCount,
                total: view.comparableCount,
              })}
      </h3>
      <p className="mt-1 text-sm text-muted">{t('freight.dashboard.variance.subtitle')}</p>

      {view.items.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title={t('freight.dashboard.variance.emptyTitle')}
            description={t('freight.dashboard.variance.emptyDescription')}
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
                    className="min-h-11 rounded text-start text-sm font-semibold text-accent-ink underline-offset-4 hover:underline"
                  >
                    {item.jobId}
                  </button>
                  {item.provisional && (
                    <FreightStatusBadge tone="warning">
                      {t('freight.dashboard.variance.provisional')}
                    </FreightStatusBadge>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <DirectionSignal item={item} label={directionLabel(item.direction)} />
                  <span className="money text-sm font-semibold text-ink">
                    {formatFreightPaisa(item.amount)}
                  </span>
                </div>
                <div
                  className="relative mt-2 h-2 overflow-hidden rounded-full bg-surface"
                  aria-hidden="true"
                >
                  <span className="absolute inset-y-0 start-1/2 w-px -translate-x-1/2 rtl:translate-x-1/2 bg-line" />
                  {item.direction !== 'on' && (
                    <span
                      className={`absolute inset-y-0 max-w-[50%] rounded-full ${tone(item.direction)}`}
                      style={{
                        width: `${Math.min(item.widthPercent, 50)}%`,
                        ...(item.direction === 'above'
                          ? { insetInlineStart: '50%' }
                          : { insetInlineEnd: '50%' }),
                      }}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
          {view.comparableCount > view.items.length && (
            <Link to="/app/freight/jobs" className="btn-text mt-3">
              {t('freight.dashboard.variance.seeAll', { count: view.comparableCount })}
            </Link>
          )}
        </>
      )}
    </section>
  );
}
