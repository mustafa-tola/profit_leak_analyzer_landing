import type { ReactNode } from 'react';
import type { FreightRunResult } from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import { formatFreightPaisa } from '../freightFormat';

export function FreightKpiCard({
  label,
  value,
  context,
  note,
  primary = false,
}: {
  label: string;
  value: ReactNode;
  context: string;
  note?: string;
  primary?: boolean;
}) {
  return (
    <div className={`card min-h-[7.5rem] p-4 sm:p-5 ${primary ? 'border-s-4 border-s-accent' : ''}`}>
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">{label}</dt>
      <dd className={`money mt-2 font-semibold tracking-tight text-ink ${primary ? 'text-[30px]' : 'text-2xl'}`}>
        {value}
      </dd>
      <dd className="mt-2 text-sm text-muted">{context}</dd>
      {note !== undefined && <dd className="mt-1 text-xs text-muted">{note}</dd>}
    </div>
  );
}

export function FreightKpiStrip({ result }: { result: FreightRunResult }) {
  const t = useTranslation();
  const net = BigInt(result.dashboard.netVarianceComparablePaisa);
  const netTone =
    net < 0n ? 'text-danger' : net > 0n ? 'text-accent-ink' : 'text-ink';
  const recordedTone =
    BigInt(result.dashboard.recordedGrossProfitPaisa) < 0n ? 'text-danger' : 'text-ink';

  return (
    <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <FreightKpiCard
        primary
        label={t('freight.dashboard.kpi.netVariance')}
        value={<span className={netTone}>{formatFreightPaisa(result.dashboard.netVarianceComparablePaisa)}</span>}
        context={t('freight.dashboard.kpi.netVarianceContext', {
          comparable: result.dashboard.comparableJobCount,
          total: result.dashboard.jobCount,
        })}
        note={t('freight.dashboard.kpi.netVarianceNote')}
      />
      <FreightKpiCard
        label={t('freight.dashboard.kpi.grossAdverse')}
        value={<span className="text-danger">{formatFreightPaisa(result.dashboard.grossAdverseVarianceComparablePaisa)}</span>}
        context={t('freight.dashboard.kpi.grossAdverseContext')}
        note={t('freight.dashboard.kpi.grossAdverseNote')}
      />
      <FreightKpiCard
        label={t('freight.dashboard.kpi.recordedGrossProfit')}
        value={<span className={recordedTone}>{formatFreightPaisa(result.dashboard.recordedGrossProfitPaisa)}</span>}
        context={t('freight.dashboard.kpi.recordedGrossProfitContext')}
      />
      <FreightKpiCard
        label={t('freight.dashboard.kpi.reviewItems')}
        value={`${result.dashboard.findingCount}`}
        context={
          result.dashboard.diagnosticCount === 1
            ? t('freight.dashboard.kpi.dataCheck', { count: result.dashboard.diagnosticCount })
            : t('freight.dashboard.kpi.dataChecks', { count: result.dashboard.diagnosticCount })
        }
        note={t('freight.dashboard.kpi.reviewItemsNote')}
      />
    </dl>
  );
}
