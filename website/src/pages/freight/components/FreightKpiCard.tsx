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
  return (
    <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <FreightKpiCard
        primary
        label="Gross adverse variance"
        value={formatFreightPaisa(result.dashboard.grossAdverseVarianceComparablePaisa)}
        context={`Across ${result.dashboard.comparableJobCount} of ${result.dashboard.jobCount} jobs that can be compared`}
        note="Unfavourable differences only · not a confirmed loss."
      />
      <FreightKpiCard
        label="Recorded gross profit"
        value={formatFreightPaisa(result.dashboard.recordedGrossProfitPaisa)}
        context="All accepted jobs"
      />
      <FreightKpiCard
        label="Still to collect from customers"
        value={formatFreightPaisa(result.dashboard.receivablesPaisa)}
        context="Invoice balance"
        note="Not a loss."
      />
      <FreightKpiCard
        label="Still to pay suppliers"
        value={formatFreightPaisa(result.dashboard.payablesPaisa)}
        context="Invoice balance"
        note="Not a loss."
      />
    </dl>
  );
}
