import { Info } from 'lucide-react';
import { indexedKey, useTranslation, type Translate } from '../../i18n/useTranslation';
import { formatPercent } from '../../utils/currency';

export type SettlementProgressCounts = {
  settled: number;
  partial: number;
  oversettled: number;
  unsettled: number;
  unknown: number;
};

const SEGMENTS: Array<{
  key: keyof SettlementProgressCounts;
  index: number;
  stroke: string;
  dot: string;
}> = [
  { key: 'settled', index: 0, stroke: 'stroke-[rgb(var(--accent))]', dot: 'bg-accent' },
  { key: 'partial', index: 1, stroke: 'stroke-[rgb(var(--warn))]', dot: 'bg-warn' },
  { key: 'oversettled', index: 2, stroke: 'stroke-[rgb(var(--danger))]', dot: 'bg-danger' },
  { key: 'unsettled', index: 3, stroke: 'stroke-[rgb(var(--muted))]', dot: 'bg-slate-400 dark:bg-slate-500' },
  { key: 'unknown', index: 4, stroke: 'stroke-[rgb(var(--muted))]', dot: 'bg-slate-500 dark:bg-slate-600' },
];

function segmentLabel(index: number, t: Translate) {
  return t(indexedKey('workspace.dashboard.progress.segments', index, '.label'));
}

export function SettlementProgress({ progress }: { progress?: SettlementProgressCounts }) {
  const t = useTranslation();
  if (!progress) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-dashed border-line bg-canvas px-3 py-3 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <p>{t('workspace.dashboard.progress.availableLiveOnly')}</p>
      </div>
    );
  }

  const labeled = SEGMENTS.map((segment) => ({
    ...segment,
    label: segmentLabel(segment.index, t),
  }));
  const total = labeled.reduce((sum, segment) => sum + progress[segment.key], 0);
  if (total === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-canvas px-3 py-3 text-xs text-muted">
        {t('workspace.dashboard.progress.noData')}
      </p>
    );
  }

  const description = labeled.map(
    (segment) => `${segment.label}: ${progress[segment.key]} of ${total}`,
  ).join(', ');
  let offset = 0;
  const arcs = labeled.map((segment) => {
    const count = progress[segment.key];
    const length = (count / total) * 100;
    const arc = { ...segment, count, length, offset };
    offset += length;
    return arc;
  }).filter((arc) => arc.count > 0);

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <h5 className="text-xs font-semibold text-muted">{t('workspace.dashboard.progress.completenessTitle')}</h5>
        <span className="text-[11px] font-medium text-muted">{t('workspace.dashboard.progress.shipmentCounts')}</span>
      </div>
      <div className="mt-3 flex min-w-0 flex-wrap items-center justify-center gap-x-5 gap-y-3">
        <div className="relative h-28 w-28 shrink-0 sm:h-32 sm:w-32">
          <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="21" cy="21" r="15.9155" fill="none" strokeWidth="5" className="stroke-subtle" />
            {arcs.map((arc) => (
              <circle
                key={arc.key}
                cx="21"
                cy="21"
                r="15.9155"
                fill="none"
                strokeWidth="5"
                pathLength={100}
                strokeDasharray={`${arc.length} ${100 - arc.length}`}
                strokeDashoffset={-arc.offset}
                className={arc.stroke}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-xl font-semibold leading-none tabular-nums text-ink">{total.toLocaleString('en-US')}</span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted">{t('workspace.dashboard.progress.shipments')}</span>
          </div>
        </div>
        <ul className="min-w-0 flex-[1_1_12rem] space-y-2">
          {labeled.map((segment) => {
            const count = progress[segment.key];
            return (
              <li key={segment.key} className="flex min-w-0 items-center gap-2 text-xs">
                <span className={`h-2 w-2 shrink-0 rounded-full ${segment.dot}`} aria-hidden="true" />
                <span className="min-w-0 flex-1 text-muted">{segment.label}</span>
                <span className="shrink-0 font-semibold tabular-nums text-ink">{count.toLocaleString('en-US')}</span>
                <span className="w-11 shrink-0 text-end tabular-nums text-muted">
                  {formatPercent(count, total, 0)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="sr-only" role="img" aria-label={t('workspace.dashboard.progress.completenessAria', { description })}>
        {t('workspace.dashboard.progress.completenessCaption')}
      </p>
    </div>
  );
}
