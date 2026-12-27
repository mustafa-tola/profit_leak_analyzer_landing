import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLocale } from '../../i18n/localeContext';
import { useTranslation, type Translate } from '../../i18n/useTranslation';
import type { ChartLayerProps } from './ExpenseChart';

type TooltipEntry = { name?: string; value?: number; color?: string };
type TooltipContentProps = { active?: boolean; payload?: TooltipEntry[]; label?: string };

export function ChartLayer({ data, c, sampleLabel }: ChartLayerProps) {
  const { dir } = useLocale();
  const t = useTranslation();
  const rtl = dir === 'rtl';
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        barCategoryGap="28%"
        margin={{ top: 8, right: rtl ? -16 : 8, left: rtl ? 8 : -16, bottom: 0 }}
      >
        <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 3" />
        <XAxis
          dataKey="month"
          reversed={rtl}
          tickLine={false}
          axisLine={false}
          tick={{ fill: c.tick, fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: c.tick, fontSize: 12 }}
          tickFormatter={(v: number) => `${v}k`}
        />
        <Tooltip
          cursor={{ fill: c.cursor }}
          content={(props) => renderTooltip(props as unknown as TooltipContentProps, sampleLabel, t)}
        />
        <Bar dataKey="forward" name={t('workspace.dashboard.chart.forwardFreight')} stackId="cost" fill={c.forward} radius={[0, 0, 0, 0]} />
        <Bar dataKey="returns" name={t('workspace.dashboard.chart.returnFreight')} stackId="cost" fill={c.returns} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function renderTooltip({ active, payload, label }: TooltipContentProps, sampleLabel: string, t: Translate) {
  if (!active || !payload || payload.length === 0) return null;
  const total = payload.reduce((sum, p) => sum + (p.value ?? 0), 0);
  return (
    <div className="rounded-xl border border-line bg-surface px-3.5 py-3 text-xs shadow-lift">
      <p className="font-semibold text-ink">{label}{sampleLabel ? ` · ${sampleLabel}` : ''}</p>
      {payload.map((p) => (
        <p key={p.name} className="mt-1.5 flex items-center justify-between gap-6 text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: p.color }} aria-hidden="true" />
            {p.name}
          </span>
          <span className="tabular-nums text-ink">PKR {p.value?.toFixed(1)}k</span>
        </p>
      ))}
      <p className="mt-2 flex justify-between border-t border-line pt-2 font-medium text-ink">
        <span>{t('workspace.dashboard.chart.total')}</span>
        <span className="tabular-nums">PKR {total.toFixed(1)}k</span>
      </p>
    </div>
  );
}
