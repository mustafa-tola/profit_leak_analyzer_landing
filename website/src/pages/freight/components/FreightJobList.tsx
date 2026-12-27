import type {
  FreightJobOrigin,
  FreightJobResult,
} from '../../../freight/index';
import { useTranslation, type Translate } from '../../../i18n/useTranslation';
import {
  formatFreightMoneyOrDash,
  formatFreightPaisa,
  formatFreightPercent,
  freightJobStatusLabel,
} from '../freightFormat';
import { FreightFinancialSignal } from './FreightFinancialSignal';
import { FreightStatusBadge } from './FreightPresentation';
import { buildFinancialSignals } from './freightViewModels';

export interface FreightJobListProps {
  jobs: readonly FreightJobResult[];
  origins: ReadonlyMap<string, FreightJobOrigin>;
  onSelect: (jobId: string) => void;
  registerRowButton: (
    jobId: string,
    variant: 'desktop' | 'mobile',
    element: HTMLButtonElement | null,
  ) => void;
}

function routeText(origin: FreightJobOrigin | undefined, t: Translate): string {
  return origin === undefined
    ? t('freight.jobs.routeNotSupplied')
    : t('freight.jobs.routeArrow', { origin: origin.origin, destination: origin.destination });
}

export function FreightJobList({
  jobs,
  origins,
  onSelect,
  registerRowButton,
}: FreightJobListProps) {
  const t = useTranslation();
  return (
    <>
      <div className="table-wrap hidden md:block" role="region" aria-label={t('freight.jobs.ariaJobs')} tabIndex={0}>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t('freight.jobs.table.job')}</th>
              <th scope="col">{t('freight.jobs.table.route')}</th>
              <th scope="col">{t('freight.jobs.table.jobStatus')}</th>
              <th scope="col">{t('freight.jobs.table.financialSignal')}</th>
              <th scope="col">{t('freight.jobs.table.recordedProfit')}</th>
              <th scope="col">{t('freight.jobs.table.variance')}</th>
              <th scope="col">{t('freight.jobs.table.margin')}</th>
              <th scope="col">{t('freight.jobs.table.figureQuality')}</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const signals = buildFinancialSignals(job, t);
              return (
                <tr key={job.jobId}>
                  <th scope="row" className="border-b border-line px-4 py-3.5 text-start text-sm font-semibold text-ink">
                    <button
                      type="button"
                      ref={(element) => registerRowButton(job.jobId, 'desktop', element)}
                      onClick={() => onSelect(job.jobId)}
                      className="rounded text-start font-semibold text-accent-ink underline-offset-4 hover:underline"
                    >
                      {job.jobId}
                    </button>
                  </th>
                  <td className="text-sm text-muted">{routeText(origins.get(job.jobId), t)}</td>
                  <td>
                    <FreightStatusBadge tone="info">
                      {freightJobStatusLabel(job.status, t)}
                    </FreightStatusBadge>
                  </td>
                  <td>
                    <FreightFinancialSignal kind={signals.profit.kind} tone={signals.profit.tone}>
                      {signals.profit.label}
                    </FreightFinancialSignal>
                  </td>
                  <td className="money">{formatFreightPaisa(job.recordedGrossProfitPaisa)}</td>
                  <td>
                    <div className="money text-sm text-ink">
                      {formatFreightMoneyOrDash(job.signedVariancePaisa)}
                    </div>
                    <FreightFinancialSignal kind={signals.variance.kind} tone={signals.variance.tone}>
                      {signals.variance.label}
                    </FreightFinancialSignal>
                  </td>
                  <td>
                    <div className="money text-sm text-ink">
                      {formatFreightPercent(job.grossMarginPercent)}
                    </div>
                    <FreightFinancialSignal kind={signals.margin.kind} tone={signals.margin.tone}>
                      {signals.margin.label}
                    </FreightFinancialSignal>
                  </td>
                  <td>
                    <FreightFinancialSignal
                      kind={signals.figureQuality.kind}
                      tone={signals.figureQuality.tone}
                    >
                      {signals.figureQuality.label}
                    </FreightFinancialSignal>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-3 md:hidden">
        {jobs.map((job) => {
          const signals = buildFinancialSignals(job);
          return (
            <li key={job.jobId} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  ref={(element) => registerRowButton(job.jobId, 'mobile', element)}
                  onClick={() => onSelect(job.jobId)}
                  className="min-h-11 rounded text-start font-display text-base font-semibold text-accent-ink underline-offset-4 hover:underline"
                >
                  {job.jobId}
                </button>
                <FreightStatusBadge tone="info">
                  {freightJobStatusLabel(job.status, t)}
                </FreightStatusBadge>
              </div>
              <p className="mt-1 text-sm text-muted">{routeText(origins.get(job.jobId), t)}</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t('freight.jobs.table.recordedProfit')}
                  </dt>
                  <dd className="money mt-0.5 font-semibold text-ink">
                    {formatFreightPaisa(job.recordedGrossProfitPaisa)}
                  </dd>
                  <dd className="mt-1">
                    <FreightFinancialSignal kind={signals.profit.kind} tone={signals.profit.tone}>
                      {signals.profit.label}
                    </FreightFinancialSignal>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t('freight.jobs.table.variance')}
                  </dt>
                  <dd className="money mt-0.5 font-semibold text-ink">
                    {formatFreightMoneyOrDash(job.signedVariancePaisa)}
                  </dd>
                  <dd className="mt-1">
                    <FreightFinancialSignal kind={signals.variance.kind} tone={signals.variance.tone}>
                      {signals.variance.label}
                    </FreightFinancialSignal>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t('freight.jobs.table.margin')}
                  </dt>
                  <dd className="money mt-0.5 font-semibold text-ink">
                    {formatFreightPercent(job.grossMarginPercent)}
                  </dd>
                  <dd className="mt-1">
                    <FreightFinancialSignal kind={signals.margin.kind} tone={signals.margin.tone}>
                      {signals.margin.label}
                    </FreightFinancialSignal>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t('freight.jobs.table.figureQuality')}
                  </dt>
                  <dd className="mt-1">
                    <FreightFinancialSignal
                      kind={signals.figureQuality.kind}
                      tone={signals.figureQuality.tone}
                    >
                      {signals.figureQuality.label}
                    </FreightFinancialSignal>
                  </dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>
    </>
  );
}
