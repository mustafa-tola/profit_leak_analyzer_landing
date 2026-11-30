import { useEffect, useMemo, useRef } from 'react';
import type { Dispatch } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, Search } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type {
  FreightFileName,
  FreightFinding,
  FreightJobResult,
  FreightRunResult,
} from '../../../freight/index';
import {
  FREIGHT_DUE_STATUS_LABELS,
  FREIGHT_FINDING_LABELS,
  FREIGHT_JOB_STATUS_LABELS,
  FREIGHT_RELIABILITY_LABELS,
  formatFreightDate,
  formatFreightMoneyOrDash,
  formatFreightPaisa,
  formatFreightPercent,
} from '../freightFormat';
import {
  FreightDefinitionList,
  FreightPreviousResultCard,
  FreightPrototypeLabel,
  FreightStateNotice,
  FreightStatusBadge,
} from '../components/FreightPresentation';
import type { FreightAction, FreightState } from '../freightState';

function sourceFileLabel(file: FreightFileName): string {
  if (file === 'jobs.csv') return 'Jobs file';
  if (file === 'customer_transactions.csv') return 'Customer invoices and receipts';
  return 'Supplier invoices and payments';
}

function jobTone(job: FreightJobResult): 'success' | 'warning' | 'info' {
  if (job.status === 'CLOSED') return 'success';
  if (job.status === 'BILLABLE') return 'info';
  return 'warning';
}

export function FreightJobsScreen({
  state,
  dispatch,
}: {
  state: FreightState;
  dispatch: Dispatch<FreightAction>;
}) {
  const result = state.lastValidResult;
  const returnJobIdRef = useRef<string | null>(null);
  const rowButtonRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (state.selectedJobId !== null || returnJobIdRef.current === null) return;
    const jobId = returnJobIdRef.current;
    returnJobIdRef.current = null;
    rowButtonRefs.current.get(jobId)?.focus();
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
    <div className="space-y-6">
      <FreightPrototypeLabel />
      <FreightStateNotice state={state} />
      {state.blocked !== null && result !== null && <FreightPreviousResultCard result={result} />}

      {result === null ? (
        !state.loading && state.blocked === null ? (
          <EmptyState
            title="No analysis yet"
            description="Load freight data and run the checks before reviewing jobs."
            action={
              <Link to="/app/freight/import" className="btn-secondary">
                Go to import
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
              Jobs
            </h2>
            <p className="mt-1 text-sm text-muted">
              Open a job to see recorded figures, balances and its source records.
            </p>
          </section>

          <section aria-label="Filter jobs" className="card p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="freight-job-search"
                label="Job reference"
                type="search"
                value={state.jobQuery}
                placeholder="Search jobs"
                onChange={(event) => dispatch({ type: 'SET_JOB_QUERY', value: event.target.value })}
              />
              <Select
                id="freight-job-status"
                label="Status"
                value={state.jobStatus}
                onChange={(event) =>
                  dispatch({
                    type: 'SET_JOB_STATUS',
                    value: event.target.value as typeof state.jobStatus,
                  })
                }
              >
                <option value="ALL">All statuses</option>
                <option value="OPEN">Open</option>
                <option value="BILLABLE">Ready to bill</option>
                <option value="CLOSED">Closed</option>
              </Select>
              <Select
                id="freight-job-sort"
                label="Sort by"
                value={state.jobSort}
                onChange={(event) =>
                  dispatch({ type: 'SET_JOB_SORT', value: event.target.value as typeof state.jobSort })
                }
              >
                <option value="reference">Job reference</option>
                <option value="variance">Largest adverse variance</option>
                <option value="margin">Lowest margin</option>
              </Select>
            </div>
          </section>

          {filteredJobs.length === 0 ? (
            <EmptyState
              title="No jobs match these filters."
              description="Try a different reference or clear the filters."
              icon={<Search className="h-5 w-5 text-muted" aria-hidden="true" />}
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="table-wrap" role="region" aria-label="Jobs" tabIndex={0}>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Job</th>
                    <th scope="col">Route</th>
                    <th scope="col">Status</th>
                    <th scope="col">Recorded profit</th>
                    <th scope="col">Variance</th>
                    <th scope="col">Margin</th>
                    <th scope="col">Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map((job) => {
                    const origin = origins.get(job.jobId);
                    return (
                      <tr key={job.jobId}>
                        <th scope="row" className="border-b border-line px-4 py-3.5 text-left text-sm font-semibold text-ink">
                          <button
                            type="button"
                            ref={(element) => {
                              if (element !== null) rowButtonRefs.current.set(job.jobId, element);
                              else rowButtonRefs.current.delete(job.jobId);
                            }}
                            onClick={() => {
                              returnJobIdRef.current = job.jobId;
                              dispatch({ type: 'SELECT_JOB', jobId: job.jobId });
                            }}
                            className="rounded text-left font-semibold text-accent-ink underline-offset-4 hover:underline"
                          >
                            {job.jobId}
                          </button>
                        </th>
                        <td className="text-sm text-muted">
                          {origin !== undefined ? `${origin.origin} → ${origin.destination}` : 'Route not supplied'}
                        </td>
                        <td>
                          <FreightStatusBadge tone={jobTone(job)}>
                            {FREIGHT_JOB_STATUS_LABELS[job.status]}
                          </FreightStatusBadge>
                        </td>
                        <td className="money">{formatFreightPaisa(job.recordedGrossProfitPaisa)}</td>
                        <td className="money">{formatFreightMoneyOrDash(job.signedVariancePaisa)}</td>
                        <td className="money">{formatFreightPercent(job.grossMarginPercent)}</td>
                        <td>
                          <FreightStatusBadge tone={job.provisional ? 'warning' : 'success'}>
                            {job.provisional ? 'Provisional' : 'Complete'}
                          </FreightStatusBadge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
  const origin = result.jobOrigins.find((item) => item.jobId === job.jobId);
  const balances = result.invoiceBalances.filter((balance) => balance.jobId === job.jobId);
  const findings = result.findings.filter((finding) => finding.jobId === job.jobId);
  const variance =
    job.signedVariancePaisa === null
      ? 'A variance is not shown because the approved baseline is unknown or the records are not complete.'
      : BigInt(job.signedVariancePaisa) < 0n
        ? `Recorded gross profit is ${formatFreightPaisa(job.adverseVariancePaisa)} below the approved baseline for comparable records.`
        : `Recorded gross profit is ${formatFreightPaisa(job.favourableVariancePaisa)} above the approved baseline for comparable records.`;

  return (
    <div className="space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />}
        onClick={onBack}
      >
        Back to jobs
      </Button>

      <section aria-labelledby="freight-job-detail-heading">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="freight-job-detail-heading" className="font-display text-2xl font-semibold text-ink">
            {job.jobId}
          </h2>
          <FreightStatusBadge tone={jobTone(job)}>{FREIGHT_JOB_STATUS_LABELS[job.status]}</FreightStatusBadge>
          <FreightStatusBadge tone={job.provisional ? 'warning' : 'success'}>
            {job.provisional ? 'Provisional figures' : 'Complete records'}
          </FreightStatusBadge>
        </div>
        <p className="mt-1 text-sm text-muted">
          {origin !== undefined ? `${origin.origin} to ${origin.destination}` : 'Route not supplied'} · Analysis date{' '}
          {formatFreightDate(result.cutoff)}
        </p>
      </section>

      <section aria-labelledby="freight-job-numbers-heading" className="card p-5 sm:p-6">
        <h3 id="freight-job-numbers-heading" className="font-display text-lg font-semibold text-ink">
          Numbers for this job
        </h3>
        <div className="mt-4">
          <FreightDefinitionList
            rows={[
              {
                label: 'Expected revenue',
                value: formatFreightMoneyOrDash(job.expectedRevenuePaisa),
                hint: job.expectedRevenuePaisa === null ? 'Unknown baseline' : undefined,
              },
              { label: 'Recorded revenue', value: formatFreightPaisa(job.recordedRevenuePaisa) },
              {
                label: 'Expected cost',
                value: formatFreightMoneyOrDash(job.expectedCostPaisa),
                hint: job.expectedCostPaisa === null ? 'Unknown baseline' : undefined,
              },
              { label: 'Recorded direct cost', value: formatFreightPaisa(job.recordedDirectCostPaisa) },
              {
                label: 'Expected gross profit',
                value: formatFreightMoneyOrDash(job.expectedGrossProfitPaisa),
                hint: job.expectedGrossProfitPaisa === null ? 'Unknown baseline' : undefined,
              },
              { label: 'Recorded gross profit', value: formatFreightPaisa(job.recordedGrossProfitPaisa) },
              {
                label: 'Signed variance',
                value: formatFreightMoneyOrDash(job.signedVariancePaisa),
                hint: job.signedVariancePaisa === null ? 'Unknown baseline' : undefined,
              },
              { label: 'Gross margin', value: formatFreightPercent(job.grossMarginPercent) },
              { label: 'Still to collect', value: formatFreightPaisa(job.receivablesPaisa) },
              { label: 'Still to pay', value: formatFreightPaisa(job.payablesPaisa) },
            ]}
          />
        </div>
        <p className="mt-4 text-sm text-muted">{variance}</p>
      </section>

      <section aria-labelledby="freight-job-reliability-heading" className="card p-5 sm:p-6">
        <h3 id="freight-job-reliability-heading" className="font-display text-lg font-semibold text-ink">
          How reliable are these figures?
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          <li>Revenue records: {FREIGHT_RELIABILITY_LABELS[job.reliability.revenue]}.</li>
          <li>Cost records: {FREIGHT_RELIABILITY_LABELS[job.reliability.cost]}.</li>
          <li>Customer balances: {FREIGHT_RELIABILITY_LABELS[job.reliability.receivables]}.</li>
          <li>Supplier balances: {FREIGHT_RELIABILITY_LABELS[job.reliability.payables]}.</li>
          <li>Approved baseline: {FREIGHT_RELIABILITY_LABELS[job.reliability.baseline]}.</li>
        </ul>
      </section>

      <section aria-labelledby="freight-job-balances-heading" className="card p-5 sm:p-6">
        <h3 id="freight-job-balances-heading" className="font-display text-lg font-semibold text-ink">
          Invoice balances and due status
        </h3>
        {balances.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No accepted invoices are linked to this job.</p>
        ) : (
          <div className="table-wrap mt-4" role="region" aria-label="Invoice balances for this job" tabIndex={0}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Document</th>
                  <th scope="col">Still outstanding</th>
                  <th scope="col">Due status</th>
                  <th scope="col">Due date</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((balance) => (
                  <tr key={`${balance.file}-${balance.recordId}`}>
                    <th scope="row" className="border-b border-line px-4 py-3.5 text-left text-sm font-medium text-ink">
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
                        {FREIGHT_DUE_STATUS_LABELS[balance.status]}
                      </FreightStatusBadge>
                    </td>
                    <td>{formatFreightDate(balance.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-muted">Balances are not losses or profit adjustments.</p>
      </section>

      <section aria-labelledby="freight-job-review-heading" className="card p-5 sm:p-6">
        <h3 id="freight-job-review-heading" className="font-display text-lg font-semibold text-ink">
          Review items for this job
        </h3>
        {findings.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No review items were raised for this job.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {findings.map((finding) => (
              <li key={finding.stableId} className="border-b border-line/60 pb-4 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-semibold text-ink">{FREIGHT_FINDING_LABELS[finding.code]}</h4>
                  <FreightStatusBadge tone="warning">Candidate for review</FreightStatusBadge>
                  {finding.provisional && (
                    <FreightStatusBadge tone="info">Provisional</FreightStatusBadge>
                  )}
                </div>
                <p className="money mt-2 text-sm text-ink">
                  {finding.exposurePaisa === null
                    ? 'Amount not calculated'
                    : formatFreightPaisa(finding.exposurePaisa)}
                </p>
                <p className="mt-1 text-sm text-muted">{finding.explanation}</p>
                <p className="mt-1 text-sm text-ink">Action: {finding.nextAction}</p>
              </li>
            ))}
          </ul>
        )}
        <Link
          to="/app/freight/findings"
          onClick={() => dispatch({ type: 'SET_FINDING_QUERY', value: job.jobId })}
          className="btn-text mt-4"
        >
          Open in review items <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      <details className="card p-5 sm:p-6">
        <summary className="cursor-pointer text-sm font-semibold text-ink">Source details</summary>
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <h4 className="font-semibold text-ink">Accepted invoice records</h4>
            <ul className="mt-2 space-y-1 text-muted">
              {balances.length === 0 && <li>No accepted invoice records.</li>}
              {balances.map((balance) => (
                <li key={`${balance.file}-${balance.recordId}-source`}>
                  {sourceFileLabel(balance.file)} · {balance.recordId} · {balance.documentRef} ·{' '}
                  {formatFreightPaisa(balance.amountPaisa)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-ink">Review item evidence</h4>
            <ul className="mt-2 space-y-1 text-muted">
              {findings.length === 0 && <li>No review item evidence.</li>}
              {findings.flatMap((finding: FreightFinding) =>
                finding.evidence.map((evidence) => (
                  <li key={`${finding.stableId}-${evidence.file}-${evidence.sourceRow}`}>
                    {sourceFileLabel(evidence.file)} · row {evidence.sourceRow} · {evidence.reference} ·{' '}
                    {formatFreightPaisa(evidence.amountPaisa)}
                  </li>
                )),
              )}
            </ul>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted">
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Amounts above are taken directly from the accepted source records.
        </p>
      </details>
    </div>
  );
}
