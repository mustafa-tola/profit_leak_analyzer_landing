import React from 'react';
import { CalendarDays, Download, Info, Truck } from 'lucide-react';
import { SampleBadge } from '../SampleBadge';
import { KpiRow } from './KpiRow';
import { ExpenseChart } from './ExpenseChart';
import { RunAnalytics } from './RunAnalytics';
import { SettlementBreakdown } from './SettlementBreakdown';
import { CourierTable } from './CourierTable';
import { FindingsList } from './FindingsList';
import { indexedKey, useTranslation, type Translate } from '../../i18n/useTranslation';
import { sampleDashboardData, type DashboardData } from '../../data/dashboard';

export type DashboardPreviewProps = {
  isDark: boolean;
  data?: DashboardData;
  embedded?: boolean;
  onExport?: () => void;
  /** Stable hook for the public sample-report screenshot capture. */
  screenshotId?: string;
  findingsId?: string;
};

export function DashboardLayout({
  Layer,
  status,
  isDark,
  data = sampleDashboardData,
  embedded = false,
  onExport,
  screenshotId,
  findingsId,
}: DashboardPreviewProps & Pick<React.ComponentProps<typeof ExpenseChart>, 'Layer' | 'status'>) {
  const t = useTranslation();
  const live = data.source === 'live';
  const rtoDefinition = live
    ? (data.rtoDefinition ?? t('workspace.dashboard.sample.rtoDefinition'))
    : t('workspace.dashboard.sample.rtoDefinition');
  const costDefinition = live
    ? (data.costDefinition ?? t('workspace.dashboard.sample.costDefinition'))
    : t('workspace.dashboard.sample.costDefinition');
  const settlementSlices = live
    ? data.settlementStatus
    : data.settlementStatus.map((slice, index) => ({
        ...slice,
        label: t(indexedKey('workspace.dashboard.settlement.sampleSlices', index, '.label')),
      }));

  return (
    <article id={screenshotId} className={`min-w-0 overflow-hidden rounded-[14px] border border-line bg-surface ${embedded ? 'shadow-soft' : 'shadow-lift ring-1 ring-white/10'}`}>
      <header className="border-b border-line bg-surface px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">
                {t('workspace.dashboard.title')}
              </h2>
              {live && data.analysisQuality ? <QualityBadge quality={data.analysisQuality} /> : null}
              <SampleBadge label={live ? (data.runId ? t('workspace.dashboard.badge.run', { run: data.runId.slice(0, 8) }) : t('workspace.dashboard.badge.liveRun')) : t('workspace.dashboard.badge.sampleData')} />
            </div>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
              {live ? t('workspace.dashboard.descriptionLive') : t('workspace.dashboard.descriptionSample')}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <MetaChip icon={<CalendarDays className="h-3.5 w-3.5" />} label={live ? (data.asOfDate ? t('workspace.dashboard.meta.asOf', { date: data.asOfDate }) : t('workspace.dashboard.badge.liveRun')) : t('workspace.dashboard.meta.sampleCohort')} />
              <MetaChip icon={<Truck className="h-3.5 w-3.5" />} label={live ? (data.sellerId ? t('workspace.dashboard.meta.account', { seller: data.sellerId }) : t('workspace.dashboard.meta.businessAccount')) : t('workspace.dashboard.meta.allCouriers')} />
            </div>
          </div>
          {live ? (
            onExport ? (
              <button
                type="button"
                onClick={onExport}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-[9px] action-fill px-3.5 py-2 text-sm font-semibold shadow-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <Download className="h-4 w-4" />
                {t('workspace.dashboard.exportSummaryCsv')}
              </button>
            ) : null
          ) : (
            <span
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl action-fill px-3.5 py-2 text-sm font-semibold shadow-sm"
              aria-hidden="true"
            >
              <Download className="h-4 w-4" />
              {t('workspace.dashboard.exportReport')}
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-canvas/40 px-4 py-2.5 text-xs sm:px-6">
        <SignalDot tone={qualityTone(data.analysisQuality, live)} label={t('workspace.dashboard.signals.dataQuality')} value={qualityShortLabel(data.analysisQuality, live, t)} />
        <SignalDot
          tone={(data.totalFindings ?? data.findings.length) > 0 ? 'warn' : 'good'}
          label={t('workspace.dashboard.signals.exceptions')}
          value={t('workspace.dashboard.signals.exceptionsValue', {
            total: data.totalFindings ?? data.findings.length,
            loaded: data.findings.length,
          })}
        />
        <SignalDot tone={reconciliationTone(data.analysisQuality, data.findings.length, live)} label={t('workspace.dashboard.signals.reconciliation')} value={reconciliationLabel(data.analysisQuality, data.findings.length, live, t)} />
        <span className="ms-auto hidden font-medium text-muted sm:inline">{live ? t('workspace.dashboard.signals.evidenceBackedView') : t('workspace.dashboard.signals.illustrativeSample')}</span>
      </div>

      {live && data.qualityMessage ? (
        <div className={`border-b px-4 py-3.5 sm:px-6 ${qualityMessageClass(data.analysisQuality)}`} role="status">
          <p className="flex items-start gap-2 text-sm leading-relaxed">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-semibold text-ink">{qualityLabel(data.analysisQuality, t)}:</span>{' '}
              <span className="text-muted">{data.qualityMessage}</span>
            </span>
          </p>
        </div>
      ) : null}

      <div className="min-w-0 space-y-6 bg-canvas p-4 sm:p-5 lg:p-6">
        <div id={live ? undefined : 'sample-report-overview'} className="space-y-6">
          <section aria-labelledby={live ? 'financial-heading-live' : 'financial-heading-sample'}>
            <SectionIntro
              id={live ? 'financial-heading-live' : 'financial-heading-sample'}
              title={t('workspace.dashboard.sections.financialOverview')}
              description={t('workspace.dashboard.sections.financialOverviewDescription')}
            />
            <KpiRow items={data.kpis} />
          </section>

          <section aria-labelledby={live ? 'settlement-heading-live' : 'settlement-heading-sample'}>
            <SectionIntro
              id={live ? 'settlement-heading-live' : 'settlement-heading-sample'}
              title={t('workspace.dashboard.sections.settlementHealth')}
              description={t('workspace.dashboard.sections.settlementHealthDescription')}
            />
            <SettlementBreakdown
              slices={settlementSlices}
              label={live ? data.settlementLabel : t('workspace.dashboard.sample.settlementLabel')}
              progress={data.settlementProgress}
            />
          </section>
        </div>

        <section aria-labelledby={live ? 'operations-heading-live' : 'operations-heading-sample'}>
          <SectionIntro
            id={live ? 'operations-heading-live' : 'operations-heading-sample'}
            title={t('workspace.dashboard.sections.operationalInsights')}
            description={t('workspace.dashboard.sections.operationalInsightsDescription')}
          />
          <div className="grid min-w-0 items-start gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            {live ? (
              <RunAnalytics
                findings={data.findings}
                totalFindings={data.totalFindings ?? data.findings.length}
                id={embedded ? 'run-analytics-embedded' : 'run-analytics-live'}
              />
            ) : (
              <ExpenseChart
                Layer={Layer}
                status={status}
                isDark={isDark}
                data={data.monthlyExpenses}
                label={live ? data.monthlyExpensesLabel : t('workspace.dashboard.sample.monthlyExpensesLabel')}
                sampleLabel={t('workspace.dashboard.chart.sampleLabel')}
              />
            )}
            <CourierTable
              rows={data.courierComparison}
              label={live ? data.courierComparisonLabel : t('workspace.dashboard.sample.courierComparisonLabel')}
            />
          </div>
        </section>

        <section aria-labelledby={live ? 'exceptions-heading-live' : 'exceptions-heading-sample'}>
          <SectionIntro
            id={live ? 'exceptions-heading-live' : 'exceptions-heading-sample'}
            title={t('workspace.dashboard.sections.exceptions')}
            description={t('workspace.dashboard.sections.exceptionsDescription')}
          />
          <FindingsList
            items={data.findings}
            totalFindings={data.totalFindings ?? data.findings.length}
            label={live ? data.findingsLabel : t('workspace.dashboard.findings.defaultLabel')}
            id={findingsId}
          />
        </section>

        <aside aria-label={t('workspace.dashboard.metrics.aria')} className="rounded-[14px] border border-dashed border-line bg-surface p-4 sm:p-5">
          <h3 className="font-display text-base font-semibold text-ink">{t('workspace.dashboard.metrics.title')}</h3>
          <dl className="mt-3 grid gap-4 text-sm leading-relaxed md:grid-cols-2">
            <div className="rounded-xl bg-canvas p-4 ring-1 ring-line/60">
              <dt className="font-semibold text-ink">{t('workspace.dashboard.metrics.rtoRate')}</dt>
              <dd className="mt-1 text-muted">{rtoDefinition}</dd>
            </div>
            <div className="rounded-xl bg-canvas p-4 ring-1 ring-line/60">
              <dt className="font-semibold text-ink">{t('workspace.dashboard.metrics.costPerDeliveredParcel')}</dt>
              <dd className="mt-1 text-muted">{costDefinition}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </article>
  );
}

type SignalTone = 'good' | 'warn' | 'bad' | 'neutral';

function qualityTone(quality?: string, live = true): SignalTone {
  if (!live) return 'neutral';
  if (quality === 'CLEAN') return 'good';
  if (quality === 'PARTIAL_DATA') return 'warn';
  if (quality === 'NO_VALID_SETTLEMENTS') return 'bad';
  return 'neutral';
}

function qualityShortLabel(quality: string | undefined, live: boolean, t: Translate): string {
  if (!live) return t('workspace.dashboard.qualityShort.sampleCohort');
  if (quality === 'CLEAN') return t('workspace.dashboard.qualityShort.complete');
  if (quality === 'PARTIAL_DATA') return t('workspace.dashboard.qualityShort.partial');
  if (quality === 'NO_VALID_SETTLEMENTS') return t('workspace.dashboard.qualityShort.evidenceGap');
  return quality ?? t('workspace.dashboard.qualityShort.pending');
}

function reconciliationTone(quality: string | undefined, findings: number, live: boolean): SignalTone {
  if (!live) return 'neutral';
  if (quality === 'NO_VALID_SETTLEMENTS') return 'bad';
  if (quality === 'CLEAN' && findings === 0) return 'good';
  return 'warn';
}

function reconciliationLabel(quality: string | undefined, findings: number, live: boolean, t: Translate): string {
  if (!live) return t('workspace.dashboard.reconciliation.previewOnly');
  if (quality === 'NO_VALID_SETTLEMENTS') return t('workspace.dashboard.reconciliation.evidenceGap');
  if (quality === 'CLEAN' && findings === 0) return t('workspace.dashboard.reconciliation.readyToReview');
  return t('workspace.dashboard.reconciliation.reviewRequired');
}

function SectionIntro({ id, title, description }: { id: string; title: string; description: string }) {
  return (
    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <h3 id={id} className="font-display text-base font-semibold text-ink sm:shrink-0 sm:text-lg">
        {title}
      </h3>
      <p className="max-w-xl text-xs leading-relaxed text-muted sm:text-end sm:text-sm">{description}</p>
    </div>
  );
}

function SignalDot({ tone, label, value }: { tone: SignalTone; label: string; value: string }) {
  const dot: Record<SignalTone, string> = {
    good: 'bg-accent',
    warn: 'bg-warn',
    bad: 'bg-danger',
    neutral: 'bg-slate-400 dark:bg-slate-500',
  };
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot[tone]}`} aria-hidden="true" />
      <span className="font-medium text-muted">{label}</span>
      <span className="font-semibold tabular-nums text-ink">{value}</span>
    </span>
  );
}

function qualityLabel(quality: string | undefined, t: Translate): string {
  if (quality === 'CLEAN') return t('workspace.dashboard.quality.clean');
  if (quality === 'PARTIAL_DATA') return t('workspace.dashboard.quality.partial');
  if (quality === 'NO_VALID_SETTLEMENTS') return t('workspace.dashboard.quality.evidenceGap');
  return quality ?? t('workspace.dashboard.quality.analysisStatus');
}

function qualityMessageClass(quality?: string): string {
  if (quality === 'CLEAN') return 'border-accent/20 bg-accent-soft/40';
  if (quality === 'PARTIAL_DATA') return 'border-warn/25 bg-warn-soft/70';
  if (quality === 'NO_VALID_SETTLEMENTS') return 'border-danger/25 bg-danger-soft/70';
  return 'border-line bg-subtle/60';
}

function QualityBadge({ quality }: { quality: string }) {
  const cls =
    quality === 'CLEAN'
      ? 'border-accent/30 bg-accent-soft text-ink'
      : quality === 'PARTIAL_DATA'
        ? 'border-warn/30 bg-warn-soft text-warn'
        : quality === 'NO_VALID_SETTLEMENTS'
          ? 'border-danger/30 bg-danger-soft text-danger'
          : 'border-line bg-subtle text-muted';
  return (
    <span className={`inline-flex max-w-full items-center rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${cls}`} title={qualityLabel(quality, useTranslation())}>
      {quality}
    </span>
  );
}

function MetaChip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1.5 text-xs font-medium text-muted shadow-sm">
      <span className="shrink-0 text-accent" aria-hidden="true">
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </span>
  );
}
