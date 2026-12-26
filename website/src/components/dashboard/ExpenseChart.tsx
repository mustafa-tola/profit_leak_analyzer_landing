import { monthlyExpenses as sampleExpenses, type MonthlyExpense } from '../../data/dashboard';
import { useTranslation } from '../../i18n/useTranslation';

type ExpenseChartProps = {
  Layer?: React.ComponentType<ChartLayerProps>;
  status?: string;
  isDark: boolean;
  data?: MonthlyExpense[];
  label?: string;
  sampleLabel?: string;
};

export type ChartLayerProps = {
  data: MonthlyExpense[];
  sampleLabel: string;
  c: Record<'forward' | 'returns' | 'grid' | 'tick' | 'cursor', string>;
};

export function ExpenseChart({
  Layer,
  status,
  isDark,
  data = sampleExpenses,
  label,
  sampleLabel,
}: ExpenseChartProps) {
  const t = useTranslation();
  const rangeLabel = label ?? t('workspace.dashboard.chart.sampleRange');
  const badgeLabel = sampleLabel ?? t('workspace.dashboard.chart.sampleLabel');
  const c = isDark
    ? { forward: '#10B981', returns: '#14B8A6', grid: '#1F2A44', tick: '#94A3B8', cursor: 'rgba(255,255,255,0.04)' }
    : { forward: '#0B1F44', returns: '#10B981', grid: '#CBD5E1', tick: '#64748B', cursor: 'rgba(11,31,68,0.05)' };

  return (
    <section aria-labelledby="expenses-heading" className="min-w-0 rounded-[14px] border border-line bg-surface p-4 shadow-sm sm:p-5 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 id="expenses-heading" className="font-display text-base font-semibold text-ink">{t('workspace.dashboard.chart.title')}</h3>
          <p className="mt-0.5 text-sm text-muted">{rangeLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
          <LegendDot color={c.forward} label={t('workspace.dashboard.chart.forwardFreight')} />
          <LegendDot color={c.returns} label={t('workspace.dashboard.chart.returnFreight')} />
        </div>
      </div>
      <div className="mt-4 h-56 min-h-[14rem] w-full min-w-0 sm:h-64">
        {Layer ? (
          <Layer data={data} c={c} sampleLabel={badgeLabel} />
        ) : (
          <div className="flex h-full flex-col justify-center overflow-auto text-xs text-ink">
            <table className="w-full text-end tabular-nums">
              <thead><tr><th className="text-start">{t('workspace.dashboard.chart.columns.month')}</th><th>{t('workspace.dashboard.chart.columns.forward')}</th><th>{t('workspace.dashboard.chart.columns.return')}</th></tr></thead>
              <tbody>
                {data.map(({ month, forward, returns }) => (
                  <tr key={month} className="border-t border-line">
                    <th scope="row" className="py-1 text-start">{month}</th>
                    <td>{forward}</td><td>{returns}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p role="status" className="mt-2 text-muted">{status}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} aria-hidden="true" />
      {label}
    </span>
  );
}
