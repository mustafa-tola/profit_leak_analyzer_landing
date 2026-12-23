import { steps } from '../data/steps';

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[0.34fr_0.66fr] lg:gap-14">
          <div className="max-w-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">How it works</p>
            <h2 id="how-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Upload files. See what to check.
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-muted">
              Use the CSV files you already have. No portal passwords needed.
            </p>
          </div>

          <ol className="border-t border-line">
            {steps.map((step, index) => (
              <li key={step.title} className="grid gap-4 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                <span className="font-display text-sm tabular-nums text-muted" aria-hidden="true">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{step.description}</p>
                  <p className="mt-2 text-xs leading-6 text-muted">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
