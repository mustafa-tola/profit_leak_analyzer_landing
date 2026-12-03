import type { ReactNode } from 'react';
import type { FreightRunResult } from '../../../freight/index';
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
    <div className={`card min-h-[7.5rem] p-4 sm:p-5 ${primary ? 'border-l-4 border-l-accent' : ''}`}>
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
  const net = BigInt(result.dashboard.netVarianceComparablePaisa);
  const netTone =
    net < 0n ? 'text-danger' : net > 0n ? 'text-accent-ink' : 'text-ink';
  const recordedTone =
    BigInt(result.dashboard.recordedGrossProfitPaisa) < 0n ? 'text-danger' : 'text-ink';

  return (
    <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <FreightKpiCard
        primary
        label="Net profit variance"
        value={<span className={netTone}>{formatFreightPaisa(result.dashboard.netVarianceComparablePaisa)}</span>}
        context={`Across ${result.dashboard.comparableJobCount} of ${result.dashboard.jobCount} comparable jobs`}
        note="Recorded gross profit minus expected gross profit."
      />
      <FreightKpiCard
        label="Gross adverse variance"
        value={<span className="text-danger">{formatFreightPaisa(result.dashboard.grossAdverseVarianceComparablePaisa)}</span>}
        context="Unfavourable differences only"
        note="Separate from net profit variance."
      />
      <FreightKpiCard
        label="Recorded gross profit"
        value={<span className={recordedTone}>{formatFreightPaisa(result.dashboard.recordedGrossProfitPaisa)}</span>}
        context="All accepted jobs"
      />
      <FreightKpiCard
        label="Review items"
        value={`${result.dashboard.findingCount}`}
        context={`${result.dashboard.diagnosticCount} ${result.dashboard.diagnosticCount === 1 ? 'data check' : 'data checks'}`}
        note="Candidates for review, not confirmed losses."
      />
    </dl>
  );
}
