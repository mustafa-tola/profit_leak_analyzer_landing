import { useEffect, useMemo, useRef } from 'react';
import type { Dispatch } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, Search } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type {
  FreightJobResult,
  FreightRunResult,
} from '../../../freight/index';
import { useTranslation } from '../../../i18n/useTranslation';
import {
  formatFreightDate,
  formatFreightMoneyOrDash,
  formatFreightPaisa,
  formatFreightPercent,
  freightDueStatusLabel,
  freightJobStatusLabel,
  freightReliabilityLabel,
} from '../freightFormat';
import {
  FreightDefinitionList,
  FreightPreviousResultCard,
  FreightStateNotice,
  FreightStatusBadge,
} from '../components/FreightPresentation';
import { FreightFindingCard } from '../components/FreightFindingCard';
import { FreightFinancialSignal } from '../components/FreightFinancialSignal';
import { FreightJobList } from '../components/FreightJobList';
import {
  buildFinancialSignals,
  formatFreightSourceLabel,
} from '../components/freightViewModels';
import type { FreightAction, FreightState } from '../freightState';

export function FreightJobsScreen({
  state,
  dispatch,
}: {
  state: FreightState;
  dispatch: Dispatch<FreightAction>;
}) {
  const t = useTranslation();
  const result = state.lastValidResult;
  const returnJobIdRef = useRef<string | null>(null);
  const rowButtonRefs = useRef({
    desktop: new Map<string, HTMLButtonElement>(),
    mobile: new Map<string, HTMLButtonElement>(),
  });

  useEffect(() => {
    if (state.selectedJobId !== null || returnJobIdRef.current === null) return;
    const jobId = returnJobIdRef.current;
    returnJobIdRef.current = null;
    const visibleButton = [
      rowButtonRefs.current.desktop.get(jobId),
      rowButtonRefs.current.mobile.get(jobId),
    ].find((element) => element !== undefined && element.getClientRects().length > 0);
    visibleButton?.focus();
  }, [state.selectedJobId]);

  const origins = useMemo(
    () => new Map((result?.jobOrigins ?? []).map((origin) => [origin.jobId, origin])),
    [result],
  );

  const filteredJobs = useMemo(() => {
    if (result === null) return [];
    const query = state.jobQuery.trim().toLowerCase();
    const list = result.jobs.filter((job) => {
      const matchesQuery = job.jobId.toLowerCase().includes(query);
      const matchesStatus = state.jobStatus === 'ALL' || job.status === state.jobStatus;
      return matchesQuery && matchesStatus;
    });
    return list.slice().sort((left, right) => {
      if (state.jobSort === 'variance') {
        const leftValue = left.adverseVariancePaisa === null ? -1n : BigInt(left.adverseVariancePaisa);
        const rightValue = right.adverseVariancePaisa === null ? -1n : BigInt(right.adverseVariancePaisa);
        if (leftValue !== rightValue) return leftValue > rightValue ? -1 : 1;
      } else if (state.jobSort === 'margin') {
        const leftValue = left.grossMarginPercent === null ? null : Number(left.grossMarginPercent);
        const rightValue = right.grossMarginPercent === null ? null : Number(right.grossMarginPercent);
        if (leftValue !== rightValue) {
          if (leftValue === null) return 1;
          if (rightValue === null) return -1;
          return leftValue - rightValue;
        }
      }
      return left.jobId.localeCompare(right.jobId);
    });
  }, [result, state.jobQuery, state.jobStatus, state.jobSort]);

  const selectedJob = result?.jobs.find((job) => job.jobId === state.selectedJobId) ?? null;

  const clearFilters = () => {
    dispatch({ type: 'SET_JOB_QUERY', value: '' });
    dispatch({ type: 'SET_JOB_STATUS', value: 'ALL' });
    dispatch({ type: 'SET_JOB_SORT', value: 'reference' });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <FreightStateNotice state={state} />
      {state.blocked !== null && result !== null && <FreightPreviousResultCard result={result} />}

      {result === null ? (
        !state.loading && state.blocked === null ? (
          <EmptyState
            title={t('freight.jobs.emptyTitle')}
            description={t('freight.jobs.emptyDescription')}
            action={
              <Link to="/app/freight/import" className="btn-secondary">
                {t('freight.jobs.goToImport')}
              </Link>
            }
          />
        ) : null
      ) : selectedJob !== null ? (
        <JobDetail
          job={selectedJob}
          result={result}
          onBack={() => {
            returnJobIdRef.current = selectedJob.jobId;
            dispatch({ type: 'SELECT_JOB', jobId: null });
          }}
          dispatch={dispatch}
        />
      ) : (
        <>
          <section aria-labelledby="freight-jobs-heading">
            <h2 id="freight-jobs-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
              {t('freight.jobs.heading')}
            </h2>
            <p className="mt-1 text-sm text-muted">{t('freight.jobs.intro')}</p>
          </section>

          <section aria-label={t('freight.jobs.ariaFilter')} className="card p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="freight-job-search"
                label={t('freight.jobs.jobReferenceLabel')}
                type="search"
                value={state.jobQuery}
                placeholder={t('freight.jobs.searchPlaceholder')}
                onChange={(event) => dispatch({ type: 'SET_JOB_QUERY', value: event.target.value })}
              />
              <Select
                id="freight-job-status"
                label={t('freight.jobs.jobStatusLabel')}
                value={state.jobStatus}
                onChange={(event) =>
                  dispatch({
                    type: 'SET_JOB_STATUS',
                    value: event.target.value as typeof state.jobStatus,
                  })
                }
              >
                <option value="ALL">{t('freight.jobs.allStatuses')}</option>
                <option value="OPEN">{t('freight.format.jobStatusLabels.OPEN')}</option>
                <option value="BILLABLE">{t('freight.format.jobStatusLabels.BILLABLE')}</option>
                <option value="CLOSED">{t('freight.format.jobStatusLabels.CLOSED')}</option>
              </Select>
              <Select
                id="freight-job-sort"
                label={t('freight.jobs.sortByLabel')}
                value={state.jobSort}
                onChange={(event) =>
                  dispatch({ type: 'SET_JOB_SORT', value: event.target.value as typeof state.jobSort })
                }
              >
                <option value="reference">{t('freight.jobs.sortReference')}</option>
                <option value="variance">{t('freight.jobs.sortVariance')}</option>
                <option value="margin">{t('freight.jobs.sortMargin')}</option>
              </Select>
            </div>
          </section>

          {filteredJobs.length === 0 ? (
            <EmptyState
              title={t('freight.jobs.noMatchTitle')}
              description={t('freight.jobs.noMatchDescription')}
              icon={<Search className="h-5 w-5 text-muted" aria-hidden="true" />}
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  {t('freight.jobs.clearFilters')}
                </Button>
              }
            />
          ) : (
            <FreightJobList
              jobs={filteredJobs}
              origins={origins}
              onSelect={(jobId) => {
                returnJobIdRef.current = jobId;
                dispatch({ type: 'SELECT_JOB', jobId });
              }}
              registerRowButton={(jobId, variant, element) => {
                const buttons = rowButtonRefs.current[variant];
                if (element === null) buttons.delete(jobId);
                else buttons.set(jobId, element);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

function JobDetail({
  job,
  result,
  onBack,
  dispatch,
}: {
  job: FreightJobResult;
  result: FreightRunResult;
  onBack: () => void;
  dispatch: Dispatch<FreightAction>;
}) {
  const t = useTranslation();
  const origin = result.jobOrigins.find((item) => item.jobId === job.jobId);
  const balances = result.invoiceBalances.filter((balance) => balance.jobId === job.jobId);
  const findings = result.findings.filter((finding) => finding.jobId === job.jobId);
  const signals = buildFinancialSignals(job, t);
  const variance =
    job.signedVariancePaisa === null
      ? t('freight.jobs.detail.varianceUnknown')
      : BigInt(job.signedVariancePaisa) < 0n
        ? t('freight.jobs.detail.varianceBelow', {
            amount: formatFreightPaisa(job.adverseVariancePaisa),
          })
        : t('freight.jobs.detail.varianceAbove', {
            amount: formatFreightPaisa(job.favourableVariancePaisa),
          });

  return (
    <div className="space-y-4 sm:space-y-5">
      <Button
        variant="secondary"
        size="sm"
        startIcon={<ArrowLeft className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />}
        onClick={onBack}
      >
        {t('freight.jobs.detail.backToJobs')}
      </Button>

      <section aria-labelledby="freight-job-detail-heading">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="freight-job-detail-heading" className="font-display text-2xl font-semibold text-ink">
            {job.jobId}
          </h2>
          <FreightStatusBadge tone="info">{freightJobStatusLabel(job.status, t)}</FreightStatusBadge>
          <FreightStatusBadge tone={signals.figureQuality.tone}>
            {signals.figureQuality.label}
          </FreightStatusBadge>
        </div>
        <p className="mt-1 text-sm text-muted">
          {origin !== undefined
            ? t('freight.jobs.detail.routeTo', { origin: origin.origin, destination: origin.destination })
            : t('freight.jobs.routeNotSupplied')}{' '}
          · {t('freight.jobs.detail.analysisDate', { date: formatFreightDate(result.cutoff, { translate: t }) })}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <FreightFinancialSignal kind={signals.profit.kind} tone={signals.profit.tone}>
            {signals.profit.label}
          </FreightFinancialSignal>
          <FreightFinancialSignal kind={signals.variance.kind} tone={signals.variance.tone}>
            {signals.variance.label}
          </FreightFinancialSignal>
          <FreightFinancialSignal kind={signals.margin.kind} tone={signals.margin.tone}>
            {signals.margin.label}
          </FreightFinancialSignal>
        </div>
      </section>

      <section aria-labelledby="freight-job-numbers-heading" className="card p-4 sm:p-5">
        <h3 id="freight-job-numbers-heading" className="font-display text-lg font-semibold text-ink">
          {t('freight.jobs.detail.numbersHeading')}
        </h3>
        <div className="mt-4">
          <FreightDefinitionList
            rows={[
              {
                label: t('freight.jobs.detail.expectedRevenue'),
                value: formatFreightMoneyOrDash(job.expectedRevenuePaisa),
                hint:
                  job.expectedRevenuePaisa === null
                    ? t('freight.jobs.detail.unknownBaseline')
                    : undefined,
              },
              {
                label: t('freight.jobs.detail.recordedRevenue'),
                value: formatFreightPaisa(job.recordedRevenuePaisa),
              },
              {
                label: t('freight.jobs.detail.expectedCost'),
                value: formatFreightMoneyOrDash(job.expectedCostPaisa),
                hint:
                  job.expectedCostPaisa === null
                    ? t('freight.jobs.detail.unknownBaseline')
                    : undefined,
              },
              {
                label: t('freight.jobs.detail.recordedDirectCost'),
                value: formatFreightPaisa(job.recordedDirectCostPaisa),
              },
              {
                label: t('freight.jobs.detail.expectedGrossProfit'),
                value: formatFreightMoneyOrDash(job.expectedGrossProfitPaisa),
                hint:
                  job.expectedGrossProfitPaisa === null
                    ? t('freight.jobs.detail.unknownBaseline')
                    : undefined,
              },
              {
                label: t('freight.jobs.detail.recordedGrossProfit'),
                value: formatFreightPaisa(job.recordedGrossProfitPaisa),
              },
              {
                label: t('freight.jobs.detail.differenceFromBaseline'),
                value: formatFreightMoneyOrDash(job.signedVariancePaisa),
                hint:
                  job.signedVariancePaisa === null
                    ? t('freight.jobs.detail.unknownBaseline')
                    : undefined,
              },
              { label: t('freight.jobs.detail.margin'), value: formatFreightPercent(job.grossMarginPercent) },
              {
                label: t('freight.jobs.detail.stillToCollect'),
                value: formatFreightPaisa(job.receivablesPaisa),
              },
              { label: t('freight.jobs.detail.stillToPay'), value: formatFreightPaisa(job.payablesPaisa) },
            ]}
          />
        </div>
        <p className="mt-4 text-sm text-muted">{variance}</p>
      </section>

      <section aria-labelledby="freight-job-reliability-heading" className="card p-4 sm:p-5">
        <h3 id="freight-job-reliability-heading" className="font-display text-lg font-semibold text-ink">
          {t('freight.jobs.detail.completenessHeading')}
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          <li>
            {t('freight.jobs.detail.revenueRecords', {
              status: freightReliabilityLabel(job.reliability.revenue, t),
            })}
          </li>
          <li>
            {t('freight.jobs.detail.costRecords', {
              status: freightReliabilityLabel(job.reliability.cost, t),
            })}
          </li>
          <li>
            {t('freight.jobs.detail.customerBalances', {
              status: freightReliabilityLabel(job.reliability.receivables, t),
            })}
          </li>
          <li>
            {t('freight.jobs.detail.supplierBalances', {
              status: freightReliabilityLabel(job.reliability.payables, t),
            })}
          </li>
          <li>
            {t('freight.jobs.detail.approvedBaseline', {
              status: freightReliabilityLabel(job.reliability.baseline, t),
            })}
          </li>
        </ul>
      </section>

      <section aria-labelledby="freight-job-balances-heading" className="card p-4 sm:p-5">
        <h3 id="freight-job-balances-heading" className="font-display text-lg font-semibold text-ink">
          {t('freight.jobs.detail.balancesHeading')}
        </h3>
        {balances.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t('freight.jobs.detail.noAcceptedInvoices')}</p>
        ) : (
          <div
            className="table-wrap mt-4"
            role="region"
            aria-label={t('freight.jobs.detail.ariaBalances')}
            tabIndex={0}
          >
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">{t('freight.jobs.detail.document')}</th>
                  <th scope="col">{t('freight.jobs.detail.stillOutstanding')}</th>
                  <th scope="col">{t('freight.jobs.detail.dueStatus')}</th>
                  <th scope="col">{t('freight.jobs.detail.dueDate')}</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((balance) => (
                  <tr key={`${balance.file}-${balance.recordId}`}>
                    <th scope="row" className="border-b border-line px-4 py-3.5 text-start text-sm font-medium text-ink">
                      {balance.documentRef}
                    </th>
                    <td className="money">{formatFreightPaisa(balance.outstandingPaisa)}</td>
                    <td>
                      <FreightStatusBadge
                        tone={
                          balance.status === 'OVERDUE'
                            ? 'error'
                            : balance.status === 'UNKNOWN_DUE_DATE'
                              ? 'warning'
                              : 'success'
                        }
                      >
                        {freightDueStatusLabel(balance.status, t)}
                      </FreightStatusBadge>
                    </td>
                    <td>{formatFreightDate(balance.dueDate, { translate: t })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-muted">{t('freight.jobs.detail.balancesNote')}</p>
      </section>

      <section aria-labelledby="freight-job-review-heading" className="card p-4 sm:p-5">
        <h3 id="freight-job-review-heading" className="font-display text-lg font-semibold text-ink">
          {t('freight.jobs.detail.reviewItemsHeading')}
        </h3>
        {findings.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t('freight.jobs.detail.noReviewItemsForJob')}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {findings.map((finding) => (
              <FreightFindingCard key={finding.stableId} finding={finding} />
            ))}
          </ul>
        )}
        <Link
          to="/app/freight/findings"
          onClick={() => dispatch({ type: 'SET_FINDING_QUERY', value: job.jobId })}
          className="btn-text mt-4"
        >
          {t('freight.jobs.detail.openInReviewItems')}{' '}
          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </section>

      <details className="card p-4 sm:p-5">
        <summary className="cursor-pointer text-sm font-semibold text-ink">
          {t('freight.jobs.detail.sourceDetails')}
        </summary>
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <h4 className="font-semibold text-ink">{t('freight.jobs.detail.acceptedInvoiceRecords')}</h4>
            <ul className="mt-2 space-y-1 text-muted">
              {balances.length === 0 && <li>{t('freight.jobs.detail.noAcceptedInvoiceRecords')}</li>}
              {balances.map((balance) => (
                <li key={`${balance.file}-${balance.recordId}-source`}>
                  {formatFreightSourceLabel(balance.file, t)} · {balance.documentRef} ·{' '}
                  {formatFreightPaisa(balance.amountPaisa)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-ink">{t('freight.jobs.detail.reviewItemEvidence')}</h4>
            <ul className="mt-2 space-y-1 text-muted">
              {findings.length === 0 && <li>{t('freight.jobs.detail.noReviewItemEvidence')}</li>}
              {findings.flatMap((finding) =>
                finding.evidence.map((evidence) => (
                  <li key={`${finding.stableId}-${evidence.file}-${evidence.reference}`}>
                    {formatFreightSourceLabel(evidence.file, t)} · {evidence.reference} ·{' '}
                    {formatFreightPaisa(evidence.amountPaisa)}
                  </li>
                )),
              )}
            </ul>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted">
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t('freight.jobs.detail.sourceAmountsNote')}
        </p>
      </details>
    </div>
  );
}
