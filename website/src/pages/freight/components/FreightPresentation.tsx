import type { ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  XCircle,
} from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { SampleBadge } from '../../../components/SampleBadge';
import { useTranslation, type Translate } from '../../../i18n/useTranslation';
import type { FreightDiagnostic, FreightRunResult } from '../../../freight/index';
import {
  freightDiagnosticTitle,
  freightStatusBanner,
  formatFreightPaisa,
} from '../freightFormat';
import type { FreightState } from '../freightState';

export type FreightTone = 'success' | 'warning' | 'error' | 'info' | 'loading';

const STATUS_ICON_CLASSES: Record<FreightTone, string> = {
  success: 'text-accent-ink',
  warning: 'text-warn',
  error: 'text-danger',
  info: 'text-accent-ink',
  loading: 'text-accent-ink',
};

export function FreightPrototypeLabel() {
  const t = useTranslation();
  return <SampleBadge label={t('freight.presentation.prototypeLabel')} />;
}

export function FreightStatusIcon({ tone }: { tone: FreightTone }) {
  const className = `h-4 w-4 shrink-0 ${STATUS_ICON_CLASSES[tone]}`;
  if (tone === 'success') return <CheckCircle2 className={className} aria-hidden="true" />;
  if (tone === 'warning') return <AlertTriangle className={className} aria-hidden="true" />;
  if (tone === 'error') return <XCircle className={className} aria-hidden="true" />;
  if (tone === 'loading') return <Loader2 className={`${className} animate-spin`} aria-hidden="true" />;
  return <Info className={className} aria-hidden="true" />;
}

export function FreightStatusBadge({
  tone,
  children,
}: {
  tone: FreightTone;
  children: ReactNode;
}) {
  const badgeTone =
    tone === 'error'
      ? 'border-danger/30 bg-danger-soft text-danger'
      : tone === 'warning'
        ? 'border-warn/30 bg-warn-soft text-warn'
        : tone === 'success'
          ? 'border-accent/30 bg-accent-soft text-accent-ink'
          : 'border-line bg-subtle text-muted';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeTone}`}>
      <FreightStatusIcon tone={tone} />
      {children}
    </span>
  );
}

function freightCorrectivePoints(
  diagnostics: readonly FreightDiagnostic[],
  t: Translate,
): string[] {
  const seen = new Set<string>();
  const points: string[] = [];
  for (const diagnostic of diagnostics) {
    const title = freightDiagnosticTitle(diagnostic.code, t);
    if (seen.has(title)) continue;
    seen.add(title);
    points.push(diagnostic.message);
    if (points.length === 5) break;
  }
  const remaining = diagnostics.length - points.length;
  if (remaining > 0) points.push(t('freight.presentation.moreChecks', { count: remaining }));
  if (points.length === 0) points.push(t('freight.presentation.fallbackChecks'));
  return points;
}

export function FreightStateNotice({ state }: { state: FreightState }) {
  const t = useTranslation();
  if (state.loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="flex items-center gap-3 rounded-[14px] border border-accent/30 bg-accent-soft px-4 py-3.5 text-sm text-accent-ink sm:px-5"
      >
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        <span>{freightStatusBanner('loading', t)}</span>
      </div>
    );
  }

  if (state.blocked) {
    return (
      <Alert variant="error" title={freightStatusBanner('blocked', t)}>
        <p className="mt-1 text-sm">{t('freight.presentation.fixChecksIntro')}</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
          {freightCorrectivePoints(state.blocked.diagnostics, t).map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </Alert>
    );
  }

  const result = state.lastValidResult;
  if (result === null) return null;

  if (result.status === 'PARTIAL_DATA') {
    const counts = result.rowCounts;
    const rejected =
      counts.jobs.rejected + counts.customerTransactions.rejected + counts.supplierTransactions.rejected;
    const suppressed =
      counts.jobs.duplicateSuppressed +
      counts.customerTransactions.duplicateSuppressed +
      counts.supplierTransactions.duplicateSuppressed;
    const future =
      counts.jobs.futureExcluded +
      counts.customerTransactions.futureExcluded +
      counts.supplierTransactions.futureExcluded;
    return (
      <Alert variant="warn" title={freightStatusBanner('partial', t)}>
        <p className="mt-1 text-sm">
          {t('freight.presentation.partialDetail', {
            rejected,
            suppressed,
            future,
          })}
        </p>
      </Alert>
    );
  }

  return (
    <div role="status" className="flex items-center gap-3 rounded-[14px] border border-accent/30 bg-accent-soft px-4 py-3.5 text-sm text-accent-ink sm:px-5">
      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{freightStatusBanner('success', t)}</span>
    </div>
  );
}

export function FreightPreviousResultCard({ result }: { result: FreightRunResult }) {
  const t = useTranslation();
  return (
    <section aria-label={t('freight.presentation.previousAria')} className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <FreightStatusBadge tone="success">{t('freight.presentation.previousBadge')}</FreightStatusBadge>
        <p className="text-sm text-muted">
          {t('freight.presentation.previousAcross', {
            comparable: result.dashboard.comparableJobCount,
            total: result.dashboard.jobCount,
          })}
        </p>
      </div>
      <p className="money mt-3 text-lg font-semibold text-ink">
        {formatFreightPaisa(result.dashboard.grossAdverseVarianceComparablePaisa)}
      </p>
      <p className="mt-1 text-sm text-muted">{t('freight.presentation.previousNote')}</p>
    </section>
  );
}

export function FreightDefinitionList({
  rows,
}: {
  rows: readonly { label: string; value: ReactNode; hint?: string }[];
}) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="border-b border-line/60 pb-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{row.label}</dt>
          <dd className="money mt-1 text-sm font-medium text-ink">{row.value}</dd>
          {row.hint !== undefined && <dd className="mt-0.5 text-xs text-muted">{row.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
