const capabilities = [
  {
    id: '01',
    title: 'Settlement reconciliation',
    status: 'Available for e-commerce',
    description: 'Compare expected payments with the settlements and charges you recorded. See matched amounts, missing payments, and differences.',
  },
  {
    id: '02',
    title: 'Findings to review',
    status: 'Available for e-commerce',
    description: 'Late payouts, partial payments, and unexpected fees are listed with the rule that flagged them and the source rows behind them.',
  },
  {
    id: '03',
    title: 'Outstanding balances',
    status: 'Available for e-commerce',
    description: 'See which amounts are still unpaid, which are overdue, and which are still within the agreed payment window.',
  },
  {
    id: '04',
    title: 'Job margin review',
    status: 'Preview with sample data',
    description: 'Compare approved revenue and cost against recorded revenue and cost for each freight job.',
  },
];

export function CapabilitiesSection({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">What the product shows</p>
            <h2 id="capabilities-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              The numbers, and the row they came from.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              Each view answers a finance question: what was expected, what was recorded, what is still missing, and where to look next.
            </p>

            <figure className="mt-10 hidden lg:block">
              <div className="overflow-hidden border border-line bg-canvas">
                <img
                  loading="lazy"
                  src={`/images/exception-detail-720-${theme}.webp`}
                  srcSet={`/images/exception-detail-720-${theme}.webp 720w, /images/exception-detail-1440-${theme}.webp 1440w`}
                  sizes="420px"
                  alt="Sample finding showing the amount, status, and source reference for a flagged settlement difference."
                  width={720}
                  height={869}
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-muted">
                Sample finding detail. Synthetic data.
              </figcaption>
            </figure>
          </div>

          <div className="border-t border-line">
            {capabilities.map((capability) => (
              <article key={capability.id} className="grid gap-3 border-b border-line py-7 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                <p className="font-display text-sm tabular-nums text-muted">{capability.id}</p>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{capability.title}</h3>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{capability.status}</p>
                  </div>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{capability.description}</p>
                </div>
              </article>
            ))}

            <figure className="mt-8 lg:hidden">
              <div className="overflow-hidden border border-line bg-canvas">
                <img
                  loading="lazy"
                  src={`/images/exception-detail-720-${theme}.webp`}
                  srcSet={`/images/exception-detail-420-${theme}.webp 420w, /images/exception-detail-720-${theme}.webp 720w, /images/exception-detail-1440-${theme}.webp 1440w`}
                  sizes="(min-width: 640px) calc(100vw - 50px), calc(100vw - 42px)"
                  alt="Sample finding showing the amount, status, and source reference for a flagged settlement difference."
                  width={720}
                  height={869}
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-muted">
                Sample finding detail. Synthetic data.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
