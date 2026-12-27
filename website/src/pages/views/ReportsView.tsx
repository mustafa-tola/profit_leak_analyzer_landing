import { Download } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DashboardPreview } from '../../components/dashboard/DashboardPreview';
import { useTranslation, type MessageKey } from '../../i18n/useTranslation';
import { toDashboardData } from '../../lib/analysis-adapter';
import { downloadRunCsv, type RunExportKind } from '../../lib/export';
import type { PublicAnalysisRun } from '../../lib/api';

interface ReportsViewProps {
  run: PublicAnalysisRun | null;
  isDark?: boolean;
}

const EXPORT_KINDS: Array<{ kind: RunExportKind; labelKey: MessageKey }> = [
  { kind: 'summary', labelKey: 'workspace.views.reportsView.exportButtons.summary' },
  { kind: 'exceptions', labelKey: 'workspace.views.reportsView.exportButtons.exceptions' },
  { kind: 'settlements', labelKey: 'workspace.views.reportsView.exportButtons.settlements' },
];

export function ReportsView({ run, isDark = false }: ReportsViewProps) {
  const t = useTranslation();
  if (!run) {
    return (
      <div className="empty-state">
        <h2 className="mt-4 font-display text-lg font-semibold text-ink">{t('workspace.views.common.noAnalysisSelected')}</h2>
        <p className="mt-1 text-sm text-muted">{t('workspace.views.reportsView.emptyDescription')}</p>
      </div>
    );
  }

  const qualityVariant: 'clean' | 'partial' | 'error' | 'neutral' =
    run.analysis_quality === 'CLEAN'
      ? 'clean'
      : run.analysis_quality === 'PARTIAL_DATA'
        ? 'partial'
        : run.analysis_quality === 'NO_VALID_SETTLEMENTS'
          ? 'error'
          : 'neutral';
  const qualityText =
    run.analysis_quality === 'CLEAN'
      ? t('workspace.dashboard.quality.clean')
      : run.analysis_quality === 'PARTIAL_DATA'
        ? t('workspace.dashboard.quality.partial')
        : run.analysis_quality === 'NO_VALID_SETTLEMENTS'
          ? t('workspace.dashboard.quality.evidenceGap')
          : run.analysis_quality || t('workspace.dashboard.quality.pending');
  const created = Number.isNaN(Date.parse(run.created_at))
    ? run.created_at
    : new Date(run.created_at).toLocaleString();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">{t('workspace.views.reportsView.title')}</h2>
          <p className="mt-1 text-sm text-muted">
            {t('workspace.views.reportsView.description', { run: run.run_id.slice(0, 8), quality: run.analysis_quality })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {EXPORT_KINDS.map(({ kind, labelKey }) => (
            <Button
              key={kind}
              variant={kind === 'summary' ? 'primary' : 'secondary'}
              size="sm"
              startIcon={<Download className="h-4 w-4" aria-hidden="true" />}
              onClick={() => downloadRunCsv(run, kind)}
            >
              {t(labelKey)}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs text-muted shadow-sm">
        <span className="font-mono font-semibold tracking-wide text-ink">{t('workspace.views.reportsView.runBadge', { run: run.run_id.slice(0, 8) })}</span>
        <span>{t('workspace.views.reportsView.accountPrefix')}<strong className="font-semibold text-ink">{run.seller_id}</strong></span>
        <span>{t('workspace.views.reportsView.asOfPrefix')}<strong className="font-semibold text-ink">{run.as_of_date ?? '—'}</strong></span>
        <span>{t('workspace.views.reportsView.enginePrefix')}<strong className="font-semibold text-ink">v{run.engine_version}</strong></span>
        <Badge variant={qualityVariant}>{qualityText}</Badge>
        <span className="ms-auto tabular-nums">{t('workspace.views.reportsView.created', { created })}</span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-line/60 pb-2 text-[11px] text-muted">
        <span title={run.output_hash}>{t('workspace.views.reportsView.outputHashPrefix')}<span className="font-mono font-semibold text-ink">{run.output_hash.slice(0, 12)}</span></span>
        <span>{t('workspace.views.reportsView.schemaPrefix')}<span className="font-mono font-semibold text-ink">{run.schema_version}</span></span>
        <span>{t('workspace.views.reportsView.mappingPrefix')}<span className="font-mono font-semibold text-ink">{run.mapping_version}</span></span>
      </div>

      <DashboardPreview
        embedded
        isDark={isDark}
        data={toDashboardData(run, t)}
        onExport={() => downloadRunCsv(run, 'summary')}
      />
    </div>
  );
}
