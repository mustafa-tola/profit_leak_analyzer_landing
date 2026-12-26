import { useMemo, useRef } from 'react';
import type { Dispatch, KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { DiagnosticCode, FindingCode } from '../../../freight/index';
import { useTranslation, type MessageKey } from '../../../i18n/useTranslation';
import {
  FINDING_LABEL_KEYS,
  formatFreightDate,
  freightDiagnosticTitle,
  freightFindingLabel,
  freightSeverityLabel,
} from '../freightFormat';
import { FreightExportButtons } from '../components/FreightExportButtons';
import { FreightFindingCard } from '../components/FreightFindingCard';
import {
  FreightPreviousResultCard,
  FreightStateNotice,
  FreightStatusBadge,
} from '../components/FreightPresentation';
import { formatFreightSourceLabel } from '../components/freightViewModels';
import { useLocale } from '../../../i18n/localeContext';
import type { FreightAction, FreightState, FreightTab } from '../freightState';

const FINDING_CATEGORIES = Object.keys(FINDING_LABEL_KEYS) as FindingCode[];
const TABS: ReadonlyArray<{ id: FreightTab; labelKey: MessageKey; panelId: string }> = [
  { id: 'review', labelKey: 'freight.findings.tabs[0]', panelId: 'freight-panel-review' },
  { id: 'checks', labelKey: 'freight.findings.tabs[1]', panelId: 'freight-panel-checks' },
];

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
  const t = useTranslation();
  const result = state.lastValidResult;
  const { dir } = useLocale();
  const navigate = useNavigate();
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

  const openJob = (jobId: string) => {
    dispatch({ type: 'SELECT_JOB', jobId });
    navigate('/app/freight/jobs');
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    // Horizontal arrow keys follow reading order: right advances in LTR, left in RTL.
    const forwardKey = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forwardKey || event.key === 'ArrowDown') next = (index + 1) % TABS.length;
    if (event.key === backwardKey || event.key === 'ArrowUp') next = (index - 1 + TABS.length) % TABS.length;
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
    <div className="space-y-4 sm:space-y-5">
      <FreightStateNotice state={state} />
      {state.blocked !== null && result !== null && <FreightPreviousResultCard result={result} />}

      <section aria-labelledby="freight-findings-heading">
        <h2 id="freight-findings-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
          {t('freight.findings.heading')}
        </h2>
        <p className="mt-1 text-sm text-muted">{t('freight.findings.intro')}</p>
      </section>

      {result === null ? (
        !state.loading && state.blocked === null ? (
          <EmptyState
            title={t('freight.findings.emptyTitle')}
            description={t('freight.findings.emptyDescription')}
            action={
              <Link to="/app/freight/import" className="btn-secondary">
                {t('freight.findings.goToImport')}
              </Link>
            }
          />
        ) : null
      ) : (
        <>
          <div role="tablist" aria-label={t('freight.findings.ariaTablist')} className="flex flex-wrap gap-2 border-b border-line">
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
                  className={`-mb-px min-h-11 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? 'border-accent text-accent-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {t(tab.labelKey)}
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
              className="space-y-4"
            >
              <div aria-labelledby="freight-categories-heading">
                <h3 id="freight-categories-heading" className="font-display text-lg font-semibold text-ink">
                  {t('freight.findings.categoriesHeading')}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {FINDING_CATEGORIES.map((code) => {
                    const selected = state.findingCategory === code;
                    const label = freightFindingLabel(code, t);
                    return (
                      <li key={code}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          aria-label={t('freight.findings.showAria', { label })}
                          onClick={() =>
                            dispatch({
                              type: 'SET_FINDING_CATEGORY',
                              value: selected ? 'ALL' : code,
                            })
                          }
                          className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                            selected
                              ? 'border-accent bg-accent-soft text-ink'
                              : 'border-line bg-surface text-muted hover:bg-subtle/60 hover:text-ink'
                          }`}
                        >
                          <span>{label}</span>
                          <span className="money font-semibold text-ink">{counts.get(code) ?? 0}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-2 text-xs text-muted">{t('freight.findings.countsNote')}</p>
              </div>

              <div aria-label={t('freight.findings.ariaFilterReview')} className="card p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Input
                    id="freight-finding-search"
                    label={t('freight.findings.jobOrReference')}
                    type="search"
                    value={state.findingQuery}
                    placeholder={t('freight.findings.searchPlaceholder')}
                    onChange={(event) =>
                      dispatch({ type: 'SET_FINDING_QUERY', value: event.target.value })
                    }
                  />
                  <Select
                    id="freight-finding-category"
                    label={t('freight.findings.typeLabel')}
                    value={state.findingCategory}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_FINDING_CATEGORY',
                        value: event.target.value as typeof state.findingCategory,
                      })
                    }
                  >
                    <option value="ALL">{t('freight.findings.allTypes')}</option>
                    {FINDING_CATEGORIES.map((code) => (
                      <option key={code} value={code}>
                        {freightFindingLabel(code, t)}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id="freight-finding-status"
                    label={t('freight.findings.statusLabel')}
                    value={state.findingStatus}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_FINDING_STATUS',
                        value: event.target.value as typeof state.findingStatus,
                      })
                    }
                  >
                    <option value="ALL">{t('freight.findings.allStatuses')}</option>
                    <option value="CANDIDATE">{t('freight.findings.candidateForReview')}</option>
                  </Select>
                  <Select
                    id="freight-finding-sort"
                    label={t('freight.findings.sortBy')}
                    value={state.findingSort}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_FINDING_SORT',
                        value: event.target.value as typeof state.findingSort,
                      })
                    }
                  >
                    <option value="exposure">{t('freight.findings.largestExposure')}</option>
                    <option value="job">{t('freight.findings.jobReference')}</option>
                    <option value="severity">{t('freight.findings.mostNeedsAttention')}</option>
                  </Select>
                </div>
              </div>

              {filteredFindings.length === 0 ? (
                <EmptyState
                  title={
                    result.findings.length === 0
                      ? t('freight.findings.emptyFindingsTitle')
                      : t('freight.findings.emptyFilteredFindingsTitle')
                  }
                  description={
                    result.findings.length === 0
                      ? t('freight.findings.emptyFindingsDescription')
                      : t('freight.findings.emptyFilteredDescription')
                  }
                  icon={<Search className="h-5 w-5 text-muted" aria-hidden="true" />}
                  action={
                    result.findings.length > 0 ? (
                      <Button variant="secondary" onClick={clearFindingFilters}>
                        {t('freight.findings.clearFilters')}
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <ul className="space-y-3">
                  {filteredFindings.map((finding) => (
                    <FreightFindingCard
                      key={finding.stableId}
                      finding={finding}
                      onOpenJob={() => openJob(finding.jobId)}
                    />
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
              className="space-y-4"
            >
              <div aria-label={t('freight.findings.ariaFilterChecks')} className="card p-4 sm:p-5">
                <div className="sm:max-w-xs">
                  <Select
                    id="freight-diagnostic-severity"
                    label={t('freight.findings.resultLabel')}
                    value={state.diagnosticSeverity}
                    onChange={(event) =>
                      dispatch({
                        type: 'SET_DIAGNOSTIC_SEVERITY',
                        value: event.target.value as typeof state.diagnosticSeverity,
                      })
                    }
                  >
                    <option value="ALL">{t('freight.findings.allResults')}</option>
                    <option value="BLOCK">{t('freight.format.severityLabels.BLOCK')}</option>
                    <option value="ERROR">{t('freight.format.severityLabels.ERROR')}</option>
                    <option value="WARNING">{t('freight.format.severityLabels.WARNING')}</option>
                    <option value="INFO">{t('freight.format.severityLabels.INFO')}</option>
                  </Select>
                </div>
              </div>

              <p className="text-sm text-muted">
                {t('freight.findings.checksShown', {
                  shown: filteredDiagnostics.length,
                  total: result.diagnostics.length,
                  date: formatFreightDate(result.cutoff, { translate: t }),
                })}
              </p>

              {filteredDiagnostics.length === 0 ? (
                <EmptyState
                  title={t('freight.findings.emptyChecksTitle')}
                  description={t('freight.findings.emptyChecksDescription')}
                />
              ) : (
                <ul className="space-y-3">
                  {filteredDiagnostics.map((diagnostic, index) => (
                    <li
                      key={`${diagnostic.code}-${diagnostic.file}-${diagnostic.sourceRow ?? 0}-${index}`}
                      className="card p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">
                          {freightDiagnosticTitle(diagnostic.code as DiagnosticCode, t)}
                        </h3>
                        <FreightStatusBadge tone={toneForSeverity(diagnostic.severity)}>
                          {freightSeverityLabel(diagnostic.severity, t)}
                        </FreightStatusBadge>
                      </div>
                      <p className="mt-1 text-sm text-muted">{diagnostic.message}</p>
                      <details className="mt-3 border-t border-line pt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-ink">
                          {t('freight.findings.sourceLocation')}
                        </summary>
                        <p className="mt-2 text-xs text-muted">
                          {formatFreightSourceLabel(diagnostic.file, t)}
                          {diagnostic.sourceRow !== null
                            ? t('freight.findings.sourceRow', { row: diagnostic.sourceRow })
                            : ''}
                          {diagnostic.jobId !== undefined
                            ? t('freight.findings.sourceJob', { jobId: diagnostic.jobId })
                            : ''}
                        </p>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section aria-labelledby="freight-exports-heading" className="card p-4 sm:p-5">
            <h3 id="freight-exports-heading" className="font-display text-lg font-semibold text-ink">
              {t('freight.findings.exportsHeading')}
            </h3>
            <p className="mt-1 text-sm text-muted">{t('freight.findings.exportsBody')}</p>
            <div className="mt-4">
              <FreightExportButtons lastValidResult={result} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
