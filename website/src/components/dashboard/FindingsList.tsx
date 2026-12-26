import { useMemo, useState } from 'react';
import { ChevronDown, Info, Search } from 'lucide-react';
import { findings as sampleFindings, type Finding, type FindingStatus } from '../../data/dashboard';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPKR } from '../../utils/currency';
import { FindingStatusPill } from './FindingStatusPill';
import { findingPresentation, findingReferences } from './findingPresentation';

const PAGE_SIZE = 6;
const SEVERITY_RANK: Record<FindingStatus, number> = { Overdue: 0, 'Needs review': 1, Provisional: 2 };

export function FindingsList({
  items = sampleFindings,
  totalFindings = items.length,
  label,
  id,
}: {
  items?: Finding[];
  totalFindings?: number;
  label?: string;
  id?: string;
}) {
  const t = useTranslation();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<FindingStatus | 'All'>('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((finding) => {
        if (status !== 'All' && finding.status !== status) return false;
        if (!q) return true;
        const identifiers = findingReferences(finding.evidence, t).map(({ identifier }) => identifier);
        const { name } = findingPresentation(finding.ruleId, t);
        return [finding.ruleId, finding.title, finding.courier, finding.status, name, ...identifiers]
          .some((value) => value.toLowerCase().includes(q));
      })
      .sort((a, b) => SEVERITY_RANK[a.status] - SEVERITY_RANK[b.status]);
  }, [items, query, status, t]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, safePage * PAGE_SIZE);
  const hasFilters = query.trim().length > 0 || status !== 'All';

  const clearFilters = () => {
    setQuery('');
    setStatus('All');
    setPage(1);
  };

  return (
    <section
      id={id}
      aria-labelledby="findings-heading"
      className="min-w-0 overflow-hidden rounded-[14px] border border-line bg-surface shadow-sm"
    >
      <div className="border-b border-line px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <h4 id="findings-heading" className="font-display text-base font-semibold text-ink sm:text-lg">
              {t('workspace.dashboard.findings.title')}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{label ?? t('workspace.dashboard.findings.defaultLabel')}</p>
          </div>
          {items.length > 0 ? (
            <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto xl:min-w-[360px] sm:flex-row">
              <label className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <span className="sr-only">{t('workspace.dashboard.findings.filterFindings')}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder={t('workspace.dashboard.findings.searchPlaceholder')}
                  aria-controls="findings-results"
                  className="form-input min-h-9 border-muted/60 py-2 ps-9 text-xs placeholder:text-muted focus-visible:ring-accent sm:text-sm"
                />
              </label>
              <label className="sm:w-40">
                <span className="sr-only">{t('workspace.dashboard.findings.filterByStatus')}</span>
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value as FindingStatus | 'All');
                    setPage(1);
                  }}
                  aria-controls="findings-results"
                  className="form-select min-h-9 border-muted/60 py-2 text-xs focus-visible:ring-accent sm:text-sm"
                >
                  <option value="All">{t('workspace.dashboard.findings.allStatuses')}</option>
                  <option value="Overdue">{t('workspace.dashboard.statuses.overdue')}</option>
                  <option value="Needs review">{t('workspace.dashboard.statuses.needsReview')}</option>
                  <option value="Provisional">{t('workspace.dashboard.statuses.provisional')}</option>
                </select>
              </label>
            </div>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p aria-live="polite">
            {items.length === 0
              ? t('workspace.dashboard.findings.noFindingsLoaded')
              : totalFindings !== items.length
                ? t('workspace.dashboard.findings.matchLoaded', { matched: filtered.length, total: items.length })
                : t('workspace.dashboard.findings.match', { matched: filtered.length, total: items.length })}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-8 rounded-md px-2 py-1 font-semibold text-accent-ink transition-colors hover:bg-accent-soft/60"
            >
              {t('workspace.dashboard.findings.clearFilters')}
            </button>
          ) : null}
        </div>
      </div>

      <div id="findings-results">
        {items.length === 0 ? (
          <div className="px-5 py-10 text-center sm:px-6">
            <p className="font-semibold text-ink">{totalFindings > 0 ? t('workspace.dashboard.findings.noFindingsLoaded') : t('workspace.dashboard.findings.noExceptionsFlagged')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-10 text-center sm:px-6">
            <p className="font-semibold text-ink">{t('workspace.dashboard.findings.noMatchingFindings')}</p>
            <p className="mt-1 text-sm text-muted">{t('workspace.dashboard.findings.tryClearingFilters')}</p>
          </div>
        ) : (
          <>
            <div
              className="overflow-x-auto focus-visible:outline-offset-[-3px]"
              role="region"
              aria-label={t('workspace.dashboard.findings.tableAria')}
              tabIndex={0}
            >
              <table id="findings-table" className="w-full table-fixed text-start text-sm">
                <caption className="sr-only">{t('workspace.dashboard.findings.tableCaption')}</caption>
                <thead>
                  <tr className="border-b border-line bg-canvas/70 text-[11px] font-semibold uppercase tracking-wide text-muted">
                    <th scope="col" className="px-3 py-3 sm:px-5">{t('workspace.dashboard.findings.columnFinding')}</th>
                    <th scope="col" className="w-28 px-2 py-3 text-end sm:w-36 sm:px-4">
                      {t('workspace.dashboard.findings.columnAmount')}<span className="sm:hidden">{t('workspace.dashboard.findings.columnAmountMobile')}</span>
                    </th>
                    <th scope="col" className="hidden w-36 px-2 py-3 sm:table-cell sm:px-5">{t('workspace.dashboard.findings.columnStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visible.map((finding, index) => {
                    const { name, description } = findingPresentation(finding.ruleId, t);
                    const references = findingReferences(finding.evidence, t);
                    const courier = finding.courier.trim();
                    const hasCourier = courier && courier !== '\u2014' && courier !== '-';
                    return (
                      <tr
                        key={`${finding.ruleId}-${finding.title}-${start + index}`}
                        className="align-top transition-colors duration-150 hover:bg-subtle/30 focus-within:bg-subtle/30"
                      >
                        <td className="px-3 py-3 [overflow-wrap:anywhere] sm:px-5">
                          <p className="font-semibold leading-snug text-ink">{name}</p>
                          <p className={`mt-1 text-xs leading-relaxed text-muted ${description ? '' : 'line-clamp-2'}`}>
                            {description || finding.title}
                          </p>
                          {references.length > 0 ? (
                            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums text-muted" aria-label={t('workspace.dashboard.findings.referencesAria')}>
                              {references.map(({ label, identifier }) => (
                                <li key={label} className="min-w-0">{label} <span className="font-medium text-ink">{identifier}</span></li>
                              ))}
                            </ul>
                          ) : null}
                          {hasCourier ? (
                            <p className="mt-1 text-xs text-muted">{courier}{finding.orders > 1 ? t('workspace.dashboard.findings.itemsSuffix', { count: finding.orders }) : ''}</p>
                          ) : null}
                          <details className="group mt-1">
                            <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1.5 rounded-md text-xs font-semibold text-accent-ink hover:underline [&::-webkit-details-marker]:hidden">
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
                              <span>{t('workspace.dashboard.findings.details')}<span className="sr-only">{t('workspace.dashboard.findings.detailsFor', { name })}</span></span>
                            </summary>
                            <div className="mt-1 space-y-2 rounded-lg bg-canvas p-2 text-xs leading-relaxed text-muted ring-1 ring-line sm:p-3">
                              <p>{t('workspace.dashboard.findings.rulePrefix')}<code>{finding.ruleId}</code></p>
                              <p>{finding.title}</p>
                              {finding.evidence ? (
                                <pre
                                  className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-surface p-2 [overflow-wrap:anywhere]"
                                  role="region"
                                  aria-label={t('workspace.dashboard.findings.evidenceAria', { name })}
                                  tabIndex={0}
                                >
                                  {JSON.stringify(finding.evidence, null, 2)}
                                </pre>
                              ) : <p>{t('workspace.dashboard.findings.noEvidenceFields')}</p>}
                            </div>
                          </details>
                        </td>
                        <td className="money px-2 py-3 text-end text-xs font-semibold tabular-nums text-ink [overflow-wrap:anywhere] sm:px-4 sm:text-sm">
                          {formatPKR(finding.amount)}
                          <div className="mt-2 sm:hidden"><FindingStatusPill status={finding.status} /></div>
                        </td>
                        <td className="hidden px-2 py-3 sm:table-cell sm:px-5">
                          <FindingStatusPill status={finding.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {pageCount > 1 ? (
              <nav
                className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-muted sm:px-6 sm:text-sm"
                aria-label={t('workspace.dashboard.findings.paginationAria')}
              >
                <span className="tabular-nums">{t('workspace.dashboard.findings.range', { start: start + 1, end: Math.min(safePage * PAGE_SIZE, filtered.length), total: filtered.length })}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={safePage <= 1}
                    aria-label={t('workspace.dashboard.findings.previousPageAria')}
                    className="min-h-8 rounded-md border border-muted/60 bg-canvas px-2.5 py-1.5 font-medium text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t('workspace.dashboard.findings.previous')}
                  </button>
                  <span className="tabular-nums">{t('workspace.dashboard.findings.pageOf', { page: safePage, pages: pageCount })}</span>
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                    disabled={safePage >= pageCount}
                    aria-label={t('workspace.dashboard.findings.nextPageAria')}
                    className="min-h-8 rounded-md border border-muted/60 bg-canvas px-2.5 py-1.5 font-medium text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t('workspace.dashboard.findings.next')}
                  </button>
                </div>
              </nav>
            ) : null}
          </>
        )}

      </div>

      <div className="flex gap-2.5 border-t border-line bg-warn-soft/30 px-5 py-3 text-[11px] leading-relaxed text-muted sm:px-6 sm:text-xs">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-ink">{t('workspace.dashboard.findings.provisionalTitle')}</strong> {t('workspace.dashboard.findings.provisionalBody')}
        </p>
      </div>
    </section>
  );
}
