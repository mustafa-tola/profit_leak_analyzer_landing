import { steps } from '../data/steps';

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">How it works</p>
            <h2 id="how-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              From CSV to a review queue
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Start with CSV exports of orders, shipments and settlements.
            </p>
          </div>

          <ol className="border-t border-line">
            {steps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[1.5rem_1fr] gap-2 border-b border-line py-4 md:py-6 md:grid-cols-[3rem_1fr_1fr] md:gap-8">
                <span className="text-sm font-semibold tabular-nums text-accent-ink" aria-hidden="true">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                </div>
                <div className="hidden md:block">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{step.artifactTitle}</p>
                  <ul className="mt-2 space-y-1 text-sm text-ink/80">
                    {step.artifactLines.map((line) => (
                      <li key={line} className="font-mono text-[13px]">
                        {line}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-muted">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
