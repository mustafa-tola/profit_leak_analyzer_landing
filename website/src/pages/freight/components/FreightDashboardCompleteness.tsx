import type { Dispatch } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { FreightRunResult } from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import type { FreightAction } from '../freightState';
import { buildCompleteness } from './freightDashboardPresentation';

export function FreightDashboardCompleteness({
  result,
  dispatch,
}: {
  result: FreightRunResult;
  dispatch: Dispatch<FreightAction>;
}) {
  const t = useTranslation();
  const view = buildCompleteness(result, t);

  return (
    <section aria-labelledby="freight-completeness-heading" className="card p-4 sm:p-5">
      <h3 id="freight-completeness-heading" className="font-display text-base font-semibold text-ink">
        {t('freight.dashboard.completeness.heading', {
          complete: view.completeJobs,
          total: view.jobCount,
        })}
      </h3>
      <ul className="mt-4 space-y-3 text-sm">
        {view.items.map((item) => (
          <li key={item.id} className="flex items-start gap-2.5">
            {item.attention ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
            )}
            <span className="min-w-0">
              <span className="block font-medium text-ink">{item.label}</span>
              <span className={`block text-xs ${item.attention ? 'text-warn' : 'text-muted'}`}>
                {item.detail}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">{t('freight.dashboard.completeness.footnote')}</p>
      <Link
        to="/app/freight/findings"
        onClick={() => dispatch({ type: 'SET_TAB', tab: 'checks' })}
        className="btn-text mt-2"
      >
        {t('freight.dashboard.completeness.seeDataChecks')}
      </Link>
    </section>
  );
}
