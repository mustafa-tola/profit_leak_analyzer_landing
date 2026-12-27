import { courierComparison as sampleRows, type CourierRow } from '../../data/dashboard';
import { useTranslation, type Translate } from '../../i18n/useTranslation';
import { formatPKR } from '../../utils/currency';

type EnrichedRow = CourierRow & { resolved: number; rto: number };

function settlementTime(days: number | undefined, t: Translate) {
  return days === undefined ? t('workspace.dashboard.courierTable.unavailable') : t('workspace.dashboard.courierTable.days', { days: days.toFixed(1) });
}

export function CourierTable({
  rows: inputRows = sampleRows,
  label,
}: {
  rows?: CourierRow[];
  label?: string;
}) {
  const t = useTranslation();
  const rows: EnrichedRow[] = inputRows.map((row) => {
    const resolved = row.shipped - row.inTransit;
    return { ...row, resolved, rto: resolved > 0 ? row.returned / resolved : 0 };
  });
  const cohortLabel = label ?? t('workspace.dashboard.courierTable.sampleLabel');

  return (
    <section aria-labelledby="courier-heading" className="min-w-0 rounded-[14px] border border-line bg-surface shadow-sm">
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <h4 id="courier-heading" className="font-display text-base font-semibold text-ink sm:text-lg">
          {rows.length === 1 ? t('workspace.dashboard.courierTable.singleTitle') : t('workspace.dashboard.courierTable.comparisonTitle')}
        </h4>
        {rows.length !== 1 && <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{cohortLabel}</p>}
      </div>

      {rows.length === 0 ? (
        <p className="mx-5 mb-5 mt-4 rounded-lg border border-dashed border-line bg-canvas px-4 py-6 text-center text-sm text-muted sm:mx-6">
          {t('workspace.dashboard.courierTable.noRows')}
        </p>
      ) : rows.length === 1 ? (
        <SingleCourier row={rows[0]} t={t} />
      ) : (
        <div
          className="mt-4 overflow-x-auto pb-1"
          role="region"
          aria-label={t('workspace.dashboard.courierTable.tableAria')}
          tabIndex={0}
        >
          <table className="w-full min-w-[680px] text-start text-sm">
            <caption className="sr-only">{t('workspace.dashboard.courierTable.tableCaption')}</caption>
            <thead>
              <tr className="border-y border-line bg-canvas/70 text-[11px] font-semibold uppercase tracking-wide text-muted">
                <th scope="col" className="px-5 py-3 font-semibold sm:px-6">{t('workspace.dashboard.courierTable.columns.courier')}</th>
                <th scope="col" className="px-3 py-3 text-end font-semibold">{t('workspace.dashboard.courierTable.columns.shipped')}</th>
                <th scope="col" className="px-3 py-3 text-end font-semibold">{t('workspace.dashboard.courierTable.columns.inTransit')}</th>
                <th scope="col" className="px-3 py-3 font-semibold">{t('workspace.dashboard.courierTable.columns.rtoRate')}</th>
                <th scope="col" className="px-3 py-3 text-end font-semibold">{t('workspace.dashboard.courierTable.columns.costPerDelivered')}</th>
                <th scope="col" className="px-5 py-3 text-end font-semibold sm:px-6">{t('workspace.dashboard.courierTable.columns.avgSettlement')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => {
                const rate = (row.rto * 100).toFixed(1);
                return (
                  <tr key={row.courier} className="transition-colors duration-150 hover:bg-subtle/30">
                    <th scope="row" className="px-5 py-4 font-semibold text-ink sm:px-6">{row.courier}</th>
                    <td className="px-3 py-4 text-end tabular-nums text-ink">{row.shipped.toLocaleString('en-US')}</td>
                    <td className="px-3 py-4 text-end tabular-nums text-muted">{row.inTransit}</td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="tabular-nums font-semibold text-ink"
                          title={t('workspace.dashboard.courierTable.rtoTitle', { returned: row.returned, resolved: row.resolved, rate })}
                        >
                          {rate}%
                        </span>
                        <span className="text-xs tabular-nums text-muted" title={t('workspace.dashboard.courierTable.rtoRateTitle')}>
                          {t('workspace.dashboard.courierTable.rtoBreakdown', { returned: row.returned, resolved: row.resolved })}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-end tabular-nums text-ink money">{formatPKR(row.costPerDelivered)}</td>
                    <td className="px-5 py-4 text-end tabular-nums text-muted sm:px-6">{settlementTime(row.avgSettleDays, t)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function SingleCourier({ row, t }: { row: EnrichedRow; t: Translate }) {
  return (
    <div className="px-5 pb-5 pt-3 sm:px-6 sm:pb-6">
      <dl className="rounded-lg bg-canvas px-3 py-2.5">
        <dt className="font-semibold text-ink [overflow-wrap:anywhere]">{row.courier}</dt>
        <dd className="mt-1 text-xs leading-relaxed text-muted">
          {row.resolved > 0
            ? t('workspace.dashboard.courierTable.rtoSingleDetail', {
                returned: row.returned,
                resolved: row.resolved,
                rate: (row.rto * 100).toFixed(1),
              })
            : t('workspace.dashboard.courierTable.rtoSingleNoReturn', { resolved: row.resolved })}
        </dd>
      </dl>
      <dl className="mt-3 grid gap-x-4 gap-y-3 border-t border-line pt-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,6rem),1fr))]">
        <CourierStat label={t('workspace.dashboard.courierTable.columns.shipped')} value={row.shipped.toLocaleString('en-US')} />
        <CourierStat label={t('workspace.dashboard.courierTable.columns.inTransit')} value={row.inTransit.toLocaleString('en-US')} />
        <CourierStat label={t('workspace.dashboard.courierTable.columns.costPerDelivered')} value={formatPKR(row.costPerDelivered)} />
        <CourierStat label={t('workspace.dashboard.courierTable.columns.avgSettlement')} value={settlementTime(row.avgSettleDays, t)} />
      </dl>
    </div>
  );
}

function CourierStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="money mt-1 text-sm font-semibold tabular-nums text-ink [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}
