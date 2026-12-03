import { FileText } from 'lucide-react';
import type { FreightFinding } from '../../../freight/index';
import { FreightStatusBadge } from './FreightPresentation';
import { buildFindingSummary } from './freightViewModels';

export function FreightFindingCard({
  finding,
  onOpenJob,
}: {
  finding: FreightFinding;
  onOpenJob?: () => void;
}) {
  const summary = buildFindingSummary(finding);

  return (
    <li className="card p-4 sm:p-5">
      <details>
        <summary className="cursor-pointer">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-base font-semibold text-ink">{summary.label}</span>
            <FreightStatusBadge tone="warning">Candidate for review</FreightStatusBadge>
            {finding.provisional && (
              <FreightStatusBadge tone="warning">Provisional</FreightStatusBadge>
            )}
            {summary.dueLabel !== null && (
              <FreightStatusBadge tone="info">{summary.dueLabel}</FreightStatusBadge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{summary.referenceLabel}</p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              {summary.exposureLabel}
            </span>
            <span className="money text-base font-semibold text-ink">{summary.exposureText}</span>
          </div>
          <p className="text-xs text-muted">{summary.exposureNote}</p>
          <span className="btn-text mt-3">View evidence and suggested action</span>
        </summary>

        <dl className="mt-4 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-ink">Why this was raised</dt>
            <dd className="mt-0.5 text-muted">{finding.explanation}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Suggested action</dt>
            <dd className="mt-0.5 text-muted">{finding.nextAction}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-semibold text-ink">Supporting records</dt>
            <dd className="mt-1">
              {summary.evidence.length === 0 ? (
                <p className="text-muted">No supporting records were supplied.</p>
              ) : (
                <ul className="space-y-1 text-muted">
                  {summary.evidence.map((item) => (
                    <li key={item.key} className="money text-xs">
                      {item.text}
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
        </dl>
      </details>
      {onOpenJob && (
        <button type="button" onClick={onOpenJob} className="btn-text mt-3">
          Open the job <FileText className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
