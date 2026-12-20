import { principles } from '../data/principles';

export function TrustSection() {
  return (
    <section id="trust" aria-labelledby="trust-heading" className="border-y border-line bg-surface py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">Trust and transparency</p>
            <h2 id="trust-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              How to verify a finding
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Start with the expected payout. Compare it with the recorded settlement, then check the source rows for fees, returns or missing payments.
            </p>
          </div>

          <div>
            <ol className="border-t border-line">
              {principles.map((principle, index) => (
                <li key={principle.title} className="grid gap-3 border-b border-line py-6 sm:grid-cols-[3rem_1fr]">
                  <span className="text-xs font-semibold tabular-nums text-muted" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">{principle.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{principle.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs leading-relaxed text-muted">
              Before disputing a charge, compare the flagged row with your courier agreement and settlement statement.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
