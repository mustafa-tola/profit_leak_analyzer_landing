import type { Dispatch } from 'react';
import { useNavigate } from 'react-router-dom';
import type { FreightRunResult } from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import type { FreightAction, FreightFindingCategoryFilter } from '../freightState';
import { buildFindingMix } from './freightDashboardPresentation';

export function FreightFindingMix({
  result,
  dispatch,
  selectedCategory,
}: {
  result: FreightRunResult;
  dispatch: Dispatch<FreightAction>;
  selectedCategory: FreightFindingCategoryFilter;
}) {
  const t = useTranslation();
  const navigate = useNavigate();
  const items = buildFindingMix(result.findings, t);
  const maxCount = items.reduce((current, item) => Math.max(current, item.count), 0);
  const topItem = items.find((item) => item.count > 0);
  const title =
    topItem === undefined
      ? t('freight.dashboard.findingMix.emptyTitle')
      : t('freight.dashboard.findingMix.topTitle', { label: topItem.label });

  return (
    <section aria-labelledby="freight-finding-mix-heading" className="card p-4 sm:p-5">
      <h3 id="freight-finding-mix-heading" className="font-display text-base font-semibold text-ink">
        {title}
      </h3>
      <p className="mt-1 text-sm text-muted">{t('freight.dashboard.findingMix.subtitle')}</p>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t('freight.dashboard.findingMix.emptyBody')}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => {
            const category = item.code as FreightFindingCategoryFilter;
            const selected = selectedCategory === category;
            const width = maxCount === 0 ? 0 : (item.count / maxCount) * 100;
            const inactive = item.count === 0;
            return (
              <li key={item.code}>
                <button
                  type="button"
                  aria-label={t('freight.dashboard.findingMix.showAria', { label: item.label })}
                  aria-pressed={selected}
                  onClick={() => {
                    dispatch({ type: 'SET_FINDING_CATEGORY', value: selected ? 'ALL' : category });
                    dispatch({ type: 'SET_TAB', tab: 'review' });
                    navigate('/app/freight/findings');
                  }}
                  className={`min-h-11 w-full rounded-[9px] border px-3 py-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    selected
                      ? 'border-accent bg-accent-soft'
                      : 'border-line bg-surface hover:bg-subtle/60'
                  } ${inactive ? 'opacity-75' : ''}`}
                >
                  <span className="flex min-w-0 items-center justify-between gap-3">
                    <span className="truncate text-sm text-ink">{item.label}</span>
                    <span className="money text-sm font-semibold text-ink">{item.count}</span>
                  </span>
                  <span className="mt-2 block h-1.5 rounded-full bg-canvas" aria-hidden="true">
                    <span
                      className={`block h-full rounded-full ${item.count === 0 ? 'bg-line' : 'bg-ink'}`}
                      style={{ width: `${width}%` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">
        {t('freight.dashboard.findingMix.footnote', { count: items.length })}
      </p>
    </section>
  );
}
