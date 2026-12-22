import { principles } from '../data/principles';

export function TrustSection() {
  return (
    <section id="trust" aria-labelledby="trust-heading" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">How to check a finding</p>
            <h2 id="trust-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              A finding is a place to look, not a final answer.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              Start with the expected amount. Compare it with the recorded payment or cost. Then check the source row before taking action.
            </p>
          </div>

          <div>
            <ol className="border-t border-line">
              {principles.map((principle, index) => (
                <li key={principle.title} className="grid gap-3 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                  <span className="font-display text-sm tabular-nums text-muted" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-ink">{principle.title}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-muted">{principle.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs leading-6 text-muted">
              Before disputing a charge, compare the flagged row with your courier statement, contract, or supplier record.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
