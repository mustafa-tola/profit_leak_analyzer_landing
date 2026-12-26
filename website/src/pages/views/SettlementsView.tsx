import { SettlementBreakdown } from '../../components/dashboard/SettlementBreakdown';
import { useTranslation, type MessageKey } from '../../i18n/useTranslation';
import { toDashboardData } from '../../lib/analysis-adapter';
import type { PublicAnalysisRun } from '../../lib/api';

interface SettlementsViewProps {
  run: PublicAnalysisRun | null;
}

const KPI_LABELS: Record<string, MessageKey> = {
  expected_receivable_pkr: 'workspace.views.settlementsView.kpiLabels.expectedReceivable',
  verified_paid_pkr: 'workspace.views.settlementsView.kpiLabels.verifiedPayments',
  verified_paid_paisa_pkr: 'workspace.views.settlementsView.kpiLabels.verifiedPayments',
  outstanding_receivable_pkr: 'workspace.views.settlementsView.kpiLabels.outstandingReceivables',
  potential_exposure_pkr: 'workspace.views.settlementsView.kpiLabels.provisionalDiscrepancyEstimate',
  total_adjustment_pkr: 'workspace.views.settlementsView.kpiLabels.netAdjustments',
  allocated_adjustment_pkr: 'workspace.views.settlementsView.kpiLabels.allocatedAdjustments',
  unallocated_adjustment_pkr: 'workspace.views.settlementsView.kpiLabels.unallocatedAdjustments',
  verified_paid_non_delivered_pkr: 'workspace.views.settlementsView.kpiLabels.verifiedPaymentsUndelivered',
  rto_operational_cost_pkr: 'workspace.views.settlementsView.kpiLabels.rtoOperationalCost',
  rto_fee_discrepancy_pkr: 'workspace.views.settlementsView.kpiLabels.rtoFeeDiscrepancy',
};

export function SettlementsView({ run }: SettlementsViewProps) {
  const t = useTranslation();
  if (!run) {
    return (
      <div className="empty-state">
        <h2 className="mt-4 font-display text-lg font-semibold text-ink">{t('workspace.views.common.noAnalysisSelected')}</h2>
        <p className="mt-1 text-sm text-muted">{t('workspace.views.settlementsView.emptyDescription')}</p>
      </div>
    );
  }

  const data = toDashboardData(run, t);
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">{t('workspace.nav.settlements')}</h2>
        <p className="mt-1 text-sm text-muted">
          {t('workspace.views.settlementsView.description', { run: run.run_id.slice(0, 8), quality: run.analysis_quality })}
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <SettlementBreakdown slices={data.settlementStatus} label={data.settlementLabel} progress={data.settlementProgress} />
        <div className="card p-5">
          <h3 className="font-display text-base font-semibold text-ink">{t('workspace.views.settlementsView.runKpis')}</h3>
          <dl className="mt-4 space-y-3 text-sm">
            {Object.entries(run.kpis_pkr).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-0">
                <dt className="text-muted">{KPI_LABELS[k] ? t(KPI_LABELS[k]) : k.replace(/_/g, ' ')}</dt>
                <dd className="max-w-[50%] text-end font-medium tabular-nums text-ink [overflow-wrap:anywhere]">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
