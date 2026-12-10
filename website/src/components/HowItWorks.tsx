import { FileDownIcon, FileSpreadsheetIcon, GitMergeIcon, SearchCheckIcon, UploadIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { steps, StepIcon } from '../data/steps';

const stepIcons: Record<StepIcon, LucideIcon> = {
  upload: UploadIcon,
  analyze: GitMergeIcon,
  identify: SearchCheckIcon,
  download: FileDownIcon,
};

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="border-y border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="how-heading"
          title="From raw exports to results you can act on"
          description="No new integrations or portal logins. Upload the exports you already have — e-commerce parcels or freight jobs — and get a clear reconciliation view."
        />

        <div className="relative mt-16">
          <div className="absolute left-5 right-5 top-5 hidden h-px bg-line lg:block" aria-hidden="true" />
          <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, i) => {
              const Icon = stepIcons[step.icon];
              return (
                <li key={step.title} className="relative flex flex-col">
                  <div className="flex items-center gap-3">
                    <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-sm font-bold text-ink shadow-soft">
                      {i + 1}
                    </span>
                    <span className="relative z-10 bg-surface pr-2">
                      <Icon className="h-4 w-4 text-accent-ink" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                  <div className="mt-auto pt-6">
                    <StepArtifact index={i} />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function StepArtifact({ index }: { index: number }) {
  const shell = 'rounded-lg border border-line bg-canvas p-3.5 text-[12px]';
  if (index === 0) {
    const tracks = [
      { label: 'E-commerce', files: 'orders · shipments · settlements' },
      { label: 'Freight', files: 'jobs · customer · supplier transactions' },
    ];
    return (
      <div className={`${shell} space-y-2.5`}>
        {tracks.map((track) => (
          <div key={track.label} className="flex items-start gap-2">
            <FileSpreadsheetIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-ink" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold text-ink">{track.label}</p>
              <p className="text-[11px] leading-snug text-muted">{track.files}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className={shell}>
        <div className="flex justify-between">
          <span className="font-bold text-ink">Validation & matching</span>
          <span className="tabular-nums text-muted">Automated</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full w-[92%] rounded-full bg-accent" />
        </div>
        <p className="mt-2 text-muted">Data quality and coverage are labeled clearly</p>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className={shell}>
        <p className="font-bold text-ink">Exceptions flagged for review</p>
        <p className="mt-1 text-muted">
          Evidence-backed · <span className="text-warn">provisional until verified</span>
        </p>
      </div>
    );
  }
  return (
    <div className={`${shell} flex items-center gap-2`}>
      {['Dashboard', 'History'].map((t) => (
        <span key={t} className="rounded-md border border-line bg-surface px-2 py-0.5 font-bold text-ink">
          {t}
        </span>
      ))}
      <span className="ml-1 text-muted">Traceable results</span>
    </div>
  );
}
