import type { Dispatch } from 'react';
import { useNavigate } from 'react-router-dom';
import type { FreightRunResult } from '../../../freight/index';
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
  const navigate = useNavigate();
  const items = buildFindingMix(result.findings);
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const title =
    items.length === 0
      ? 'No review items in this analysis'
      : `Most review items are ${items[0].label}`;

  return (
    <section aria-labelledby="freight-finding-mix-heading" className="card p-4 sm:p-5">
      <h3 id="freight-finding-mix-heading" className="font-display text-base font-semibold text-ink">
        {title}
      </h3>
      <p className="mt-1 text-sm text-muted">Choose a category to open its review items.</p>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No review items were raised in this analysis.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => {
            const category = item.code === 'OTHER' ? null : item.code;
            const label = `Show ${item.label} review items`;
            const content = (
              <>
                <span className="flex min-w-0 items-center justify-between gap-3">
                  <span className="truncate text-sm text-ink">{item.label}</span>
                  <span className="money text-sm font-semibold text-ink">{item.count}</span>
                </span>
                <span className="mt-2 block h-1.5 rounded-full bg-canvas" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-ink"
                    style={{ width: `${(item.count / total) * 100}%` }}
                  />
                </span>
              </>
            );

            return (
              <li key={item.code}>
                {category === null ? (
                  <div className="min-h-11 rounded-[9px] border border-line bg-canvas px-3 py-2">
                    {content}
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={label}
                    aria-pressed={selectedCategory === category}
                    onClick={() => {
                      dispatch({ type: 'SET_FINDING_CATEGORY', value: category });
                      dispatch({ type: 'SET_TAB', tab: 'review' });
                      navigate('/app/freight/findings');
                    }}
                    className={`min-h-11 w-full rounded-[9px] border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                      selectedCategory === category
                        ? 'border-accent bg-accent-soft'
                        : 'border-line bg-surface hover:bg-subtle/60'
                    }`}
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">
        Counts only. Review items can overlap and are not a loss total.
      </p>
    </section>
  );
}
