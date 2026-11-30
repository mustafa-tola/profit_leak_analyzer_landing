import { useMemo, useRef } from 'react';
import type { Dispatch, KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { DiagnosticCode, FindingCode, FreightFileName } from '../../../freight/index';
import {
  FREIGHT_DIAGNOSTIC_TITLES,
  FREIGHT_DUE_STATUS_LABELS,
  FREIGHT_FINDING_LABELS,
  FREIGHT_SEVERITY_LABELS,
  formatFreightDate,
  formatFreightPaisa,
} from '../freightFormat';
import {
  FreightExportButtons,
} from '../components/FreightExportButtons';
import {
  FreightPreviousResultCard,
  FreightPrototypeLabel,
  FreightStateNotice,
  FreightStatusBadge,
} from '../components/FreightPresentation';
import type { FreightAction, FreightState, FreightTab } from '../freightState';

const FINDING_CATEGORIES = Object.keys(FREIGHT_FINDING_LABELS) as FindingCode[];
const TABS: ReadonlyArray<{ id: FreightTab; label: string; panelId: string }> = [
  { id: 'review', label: 'Review items', panelId: 'freight-panel-review' },
  { id: 'checks', label: 'Data checks', panelId: 'freight-panel-checks' },
];

function sourceFileLabel(file: FreightFileName | 'INPUT'): string {
  if (file === 'INPUT') return 'Analysis settings';
  if (file === 'jobs.csv') return 'Jobs file';
  if (file === 'customer_transactions.csv') return 'Customer invoices and receipts';
  return 'Supplier invoices and payments';
}

function toneForSeverity(severity: 'BLOCK' | 'ERROR' | 'WARNING' | 'INFO') {
  if (severity === 'BLOCK' || severity === 'ERROR') return 'error' as const;
  if (severity === 'WARNING') return 'warning' as const;
  return 'info' as const;
}

export function FreightFindingsScreen({
  state,
  dispatch,
}: {
  state: FreightState;
  dispatch: Dispatch<FreightAction>;
}) {
  const result = state.lastValidResult;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = state.tabs === 'review' ? 0 : 1;

  const counts = useMemo(() => {
    const byCategory = new Map<FindingCode, number>();
    for (const category of FINDING_CATEGORIES) byCategory.set(category, 0);
    for (const finding of result?.findings ?? []) {
      byCategory.set(finding.code, (byCategory.get(finding.code) ?? 0) + 1);
    }
    return byCategory;
  }, [result]);

  const filteredFindings = useMemo(() => {
    if (result === null) return [];
    const query = state.findingQuery.trim().toLowerCase();
    const list = result.findings.filter((finding) => {
      const matchesQuery =
        finding.jobId.toLowerCase().includes(query) ||
        finding.entityId.toLowerCase().includes(query);
      const matchesCategory = state.findingCategory === 'ALL' || finding.code === state.findingCategory;
      const matchesStatus = state.findingStatus === 'ALL' || finding.status === state.findingStatus;
      return matchesQuery && matchesCategory && matchesStatus;
    });
    return list.slice().sort((left, right) => {
      if (state.findingSort === 'exposure') {
        const leftValue = left.exposurePaisa === null ? null : BigInt(left.exposurePaisa);
        const rightValue = right.exposurePaisa === null ? null : BigInt(right.exposurePaisa);
        if (leftValue !== rightValue) {
          if (leftValue === null) return 1;
          if (rightValue === null) return -1;
          return leftValue > rightValue ? -1 : 1;
        }
      } else if (state.findingSort === 'severity') {
        if (left.severity !== right.severity) return left.severity === 'ERROR' ? -1 : 1;
      }
      return left.jobId.localeCompare(right.jobId);
    });
  }, [result, state.findingQuery, state.findingCategory, state.findingStatus, state.findingSort]);

  const filteredDiagnostics = useMemo(() => {
    if (result === null) return [];
    return result.diagnostics.filter(
      (diagnostic) =>
        state.diagnosticSeverity === 'ALL' || diagnostic.severity === state.diagnosticSeverity,
    );
  }, [result, state.diagnosticSeverity]);

  const clearFindingFilters = () => {
    dispatch({ type: 'SET_FINDING_QUERY', value: '' });
    dispatch({ type: 'SET_FINDING_CATEGORY', value: 'ALL' });
    dispatch({ type: 'SET_FINDING_STATUS', value: 'ALL' });
    dispatch({ type: 'SET_FINDING_SORT', value: 'exposure' });
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % TABS.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + TABS.length) % TABS.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = TABS.length - 1;
    if (next !== null) {
      event.preventDefault();
      dispatch({ type: 'SET_TAB', tab: TABS[next].id });
      tabRefs.current[next]?.focus();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      dispatch({ type: 'SET_TAB', tab: TABS[index].id });
    }
  };

  return (
    <div className="space-y-6">
      <FreightPrototypeLabel />
      <FreightStateNotice state={state} />
      {state.blocked !== null && result !== null && <FreightPreviousResultCard result={result} />}

      <section aria-labelledby="freight-findings-heading">
        <h2 id="freight-findings-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
          Review items and data checks
        </h2>
        <p className="mt-1 text-sm text-muted">
          Review items are candidates for a person to check. Data checks describe the quality of the input records.
        </p>
      </section>

      {result === null ? (
        !state.loading && state.blocked === null ? (
          <EmptyState
            title="No analysis yet"
            description="Load freight data and run the checks before reviewing items."
            action={
              <Link to="/app/freight/import" className="btn-secondary">
                Go to import
              </Link>
            }
          />
        ) : null
      ) : (
        <>
          <div role="tablist" aria-label="Review sections" className="flex flex-wrap gap-1 border-b border-line">
            {TABS.map((tab, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  id={`freight-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={tab.panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => dispatch({ type: 'SET_TAB', tab: tab.id })}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? 'border-accent text-accent-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {state.tabs === 'review' ? (
            <section
              id="freight-panel-review"
              role="tabpanel"
              aria-labelledby="freight-tab-review"
              tabIndex={0}
              className="space-y-6"
            >
              <div aria-labelledby="freight-categories-heading">
                <h3 id="freight-categories-heading" className="font-display text-lg font-semibold text-ink">
                  Review categories
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {FINDING_CATEGORIES.map((code) => (
                    <li
                      key={code}
                      className="flex items-center justify-between gap-3 rounded-[9px] border border-line bg-surface px-3 py-2 text-sm"
                    >
                      <span className="text-ink">{FREIGHT_FINDING_LABELS[code]}</span>
                      <span className="money font-semibold text-muted">{counts.get(code) ?? 0}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted">
                  Items can overlap. Amounts are review exposures, not a total loss.
                </p>
              </div>

              <div aria-label="Filter review items" className="card p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Input
                    id="freight-finding-search"
                    label="Job or reference"
                    type="search"
                    value={state.findingQuery}
                    placeholder="Search"
                    onChange={(event) =>
                      dispatch({ type: 'SET_FINDING_QUERY', value: event.target.value })
                    }
                  />
                  <Select
                    id="freight-finding-category"
                    label="Category"
                    value={state.findingCategory}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_FINDING_CATEGORY',
                        value: event.target.value as typeof state.findingCategory,
                      })
                    }
                  >
                    <option value="ALL">All categories</option>
                    {FINDING_CATEGORIES.map((code) => (
                      <option key={code} value={code}>
                        {FREIGHT_FINDING_LABELS[code]}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id="freight-finding-status"
                    label="Status"
                    value={state.findingStatus}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_FINDING_STATUS',
                        value: event.target.value as typeof state.findingStatus,
                      })
                    }
                  >
                    <option value="ALL">All statuses</option>
                    <option value="CANDIDATE">Candidate for review</option>
                  </Select>
                  <Select
                    id="freight-finding-sort"
                    label="Sort by"
                    value={state.findingSort}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_FINDING_SORT',
                        value: event.target.value as typeof state.findingSort,
                      })
                    }
                  >
                    <option value="exposure">Largest exposure</option>
                    <option value="job">Job reference</option>
                    <option value="severity">Most needs attention</option>
                  </Select>
                </div>
              </div>

              {filteredFindings.length === 0 ? (
                <EmptyState
                  title="No review items match these filters."
                  description="Try a different job, category or status."
                  icon={<Search className="h-5 w-5 text-muted" aria-hidden="true" />}
                  action={
                    <Button variant="secondary" onClick={clearFindingFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <ul className="space-y-4">
                  {filteredFindings.map((finding) => (
                    <li key={finding.stableId} className="card p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {FREIGHT_FINDING_LABELS[finding.code]}
                        </h3>
                        <FreightStatusBadge tone="warning">Candidate for review</FreightStatusBadge>
                        {finding.provisional && <FreightStatusBadge tone="info">Provisional</FreightStatusBadge>}
                        {finding.dueStatus !== null && (
                          <FreightStatusBadge tone="info">
                            {FREIGHT_DUE_STATUS_LABELS[finding.dueStatus]}
                          </FreightStatusBadge>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-muted">
                        Job {finding.jobId} · {finding.entityId}
                      </p>
                      <p className="money mt-3 text-base font-semibold text-ink">
                        {finding.exposurePaisa === null
                          ? 'Amount not calculated'
                          : formatFreightPaisa(finding.exposurePaisa)}
                      </p>
                      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="font-semibold text-ink">Why this was raised</dt>
                          <dd className="mt-0.5 text-muted">{finding.explanation}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-ink">Suggested action</dt>
                          <dd className="mt-0.5 text-muted">{finding.nextAction}</dd>
                        </div>
                      </dl>
                      <details className="mt-4 border-t border-line pt-3">
                        <summary className="cursor-pointer text-sm font-semibold text-ink">Source details</summary>
                        <ul className="mt-2 space-y-1 text-xs text-muted">
                          {finding.evidence.map((evidence) => (
                            <li key={`${evidence.file}-${evidence.sourceRow}-${evidence.recordId}`}>
                              {sourceFileLabel(evidence.file)} · row {evidence.sourceRow} · {evidence.reference} ·{' '}
                              {formatFreightPaisa(evidence.amountPaisa)}
                            </li>
                          ))}
                        </ul>
                      </details>
                      <Link
                        to="/app/freight/jobs"
                        onClick={() => dispatch({ type: 'SELECT_JOB', jobId: finding.jobId })}
                        className="btn-text mt-3"
                      >
                        Open the job <FileText className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <section
              id="freight-panel-checks"
              role="tabpanel"
              aria-labelledby="freight-tab-checks"
              tabIndex={0}
              className="space-y-5"
            >
              <div aria-label="Filter data checks" className="card p-4 sm:p-5">
                <div className="sm:max-w-xs">
                  <Select
                    id="freight-diagnostic-severity"
                    label="Severity"
                    value={state.diagnosticSeverity}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_DIAGNOSTIC_SEVERITY',
                        value: event.target.value as typeof state.diagnosticSeverity,
                      })
                    }
                  >
                    <option value="ALL">All severities</option>
                    <option value="BLOCK">Stops the analysis</option>
                    <option value="ERROR">Needs correction</option>
                    <option value="WARNING">Needs attention</option>
                    <option value="INFO">For information</option>
                  </Select>
                </div>
              </div>

              <p className="text-sm text-muted">
                {filteredDiagnostics.length} of {result.diagnostics.length} data checks shown. Analysis date{' '}
                {formatFreightDate(result.cutoff)}.
              </p>

              {filteredDiagnostics.length === 0 ? (
                <EmptyState
                  title="No data checks match this filter."
                  description="Choose another severity to see more checks."
                />
              ) : (
                <ul className="space-y-3">
                  {filteredDiagnostics.map((diagnostic, index) => (
                    <li key={`${diagnostic.code}-${diagnostic.file}-${diagnostic.sourceRow ?? 0}-${index}`} className="card p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">
                          {FREIGHT_DIAGNOSTIC_TITLES[diagnostic.code as DiagnosticCode]}
                        </h3>
                        <FreightStatusBadge tone={toneForSeverity(diagnostic.severity)}>
                          {FREIGHT_SEVERITY_LABELS[diagnostic.severity]}
                        </FreightStatusBadge>
                      </div>
                      <p className="mt-1 text-sm text-muted">{diagnostic.message}</p>
                      <details className="mt-3 border-t border-line pt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-ink">Audit details</summary>
                        <p className="mt-2 text-xs text-muted">
                          {sourceFileLabel(diagnostic.file)}
                          {diagnostic.sourceRow !== null ? ` · row ${diagnostic.sourceRow}` : ''}
                          {diagnostic.jobId !== undefined ? ` · job ${diagnostic.jobId}` : ''}
                        </p>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section aria-labelledby="freight-exports-heading" className="card p-5 sm:p-6">
            <h3 id="freight-exports-heading" className="font-display text-lg font-semibold text-ink">
              Download results
            </h3>
            <p className="mt-1 text-sm text-muted">
              Exports contain only the successful analysis shown above.
            </p>
            <div className="mt-4">
              <FreightExportButtons lastValidResult={result} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
