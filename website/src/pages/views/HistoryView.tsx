import { History, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useTranslation } from '../../i18n/useTranslation';
import type { PublicAnalysisSummary } from '../../lib/api';

interface HistoryViewProps {
  runs: PublicAnalysisSummary[];
  selectedRunId: string | null;
  onSelectRun: (runId: string) => void;
  loading?: boolean;
  onRefresh?: () => void;
}

export function HistoryView({ runs, selectedRunId, onSelectRun, loading, onRefresh }: HistoryViewProps) {
  const t = useTranslation();
  return (
    <section className="rounded-lg border border-line bg-surface p-5 shadow-soft sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">{t('workspace.views.historyView.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('workspace.views.historyView.description')}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onRefresh} disabled={loading} startIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
          {loading ? t('workspace.views.historyView.refreshing') : t('workspace.views.historyView.refresh')}
        </Button>
      </div>

      {loading && runs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-canvas p-10 text-center text-sm text-muted">{t('workspace.views.historyView.loadingRuns')}</div>
      ) : runs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-canvas p-10 text-center">
          <History className="mx-auto h-12 w-12 text-muted" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-semibold text-ink">{t('workspace.views.historyView.noRuns')}</h2>
          <p className="mt-1 text-sm text-muted">{t('workspace.views.historyView.noRunsDescription')}</p>
        </div>
      ) : (
        <div className="table-wrap overflow-x-auto">
          <table className="table min-w-[760px]">
            <thead>
              <tr>
                <th scope="col" className="px-4 py-3">{t('workspace.views.historyView.columns.run')}</th>
                <th scope="col" className="px-4 py-3 text-end">{t('workspace.views.historyView.columns.expected')}</th>
                <th scope="col" className="px-4 py-3 text-end">{t('workspace.views.historyView.columns.verifiedPaid')}</th>
                <th scope="col" className="px-4 py-3 text-end">{t('workspace.views.historyView.columns.outstanding')}</th>
                <th scope="col" className="px-4 py-3 text-center">{t('workspace.views.historyView.columns.quality')}</th>
                <th scope="col" className="px-4 py-3">{t('workspace.views.historyView.columns.created')}</th>
                <th scope="col" className="px-4 py-3 text-end">{t('workspace.views.historyView.columns.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {runs.map((run) => {
                const selected = run.run_id === selectedRunId;
                const quality = run.analysis_quality === 'CLEAN' ? 'clean' : run.analysis_quality === 'NO_VALID_SETTLEMENTS' ? 'error' : 'partial';
                return (
                  <tr key={run.run_id} className={`transition-colors ${selected ? 'bg-accent-soft/40' : ''}`}>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-ink">{run.run_id.slice(0, 8)}</div>
                      <div className="text-[11px] text-muted">{t('workspace.views.historyView.asOf', { seller: run.seller_id, date: run.as_of_date ?? '—' })}</div>
                    </td>
                    <td className="px-4 py-3.5 text-end tabular-nums text-ink">{run.kpis_pkr.expected_receivable_pkr ?? '—'}</td>
                    <td className="px-4 py-3.5 text-end tabular-nums text-ink">{run.kpis_pkr.verified_paid_pkr ?? run.kpis_pkr.verified_paid_paisa_pkr ?? '—'}</td>
                    <td className="px-4 py-3.5 text-end font-medium tabular-nums text-ink">{run.kpis_pkr.outstanding_receivable_pkr ?? '—'}</td>
                    <td className="px-4 py-3.5 text-center"><Badge variant={quality}>{run.analysis_quality}</Badge></td>
                    <td className="px-4 py-3.5 text-sm text-muted">{new Date(run.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-end">
                      <Button variant={selected ? 'primary' : 'ghost'} size="sm" onClick={() => onSelectRun(run.run_id)} startIcon={<FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />}>
                        {selected ? t('workspace.views.historyView.selected') : t('workspace.views.historyView.view')}
                      </Button>
                    </td>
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
