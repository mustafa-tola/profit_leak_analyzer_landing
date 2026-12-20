const capabilities = [
  {
    id: '01',
    title: 'Reconciliation',
    description: 'Compare expected payments with recorded settlements and charges.',
    availability: 'Available · e-commerce',
  },
  {
    id: '02',
    title: 'Discrepancy detection',
    description: 'Partial settlements, late payouts and unexpected fees are flagged with the rule and source references behind each item.',
    availability: 'Available · e-commerce',
  },
  {
    id: '03',
    title: 'Outstanding balances',
    description: 'Separate overdue payments from amounts still within terms or under review.',
    availability: 'Available · e-commerce',
  },
  {
    id: '04',
    title: 'Margin analysis',
    description: 'Approved and recorded job revenue and cost are compared side by side in the freight preview.',
    availability: 'Preview · sample data',
  },
];

function findingsSources(widths: number[], theme: 'light' | 'dark') {
  return widths.map(width => `/images/exception-detail-${width}-${theme}.webp ${width}w`).join(', ');
}

export function CapabilitiesSection({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">Core product</p>
            <h2 id="capabilities-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              The numbers, with the evidence attached
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Each view answers a specific finance question. Findings remain provisional until they are checked against
              the source records.
            </p>

            <figure className="mt-5 lg:mt-10">
              <div className="overflow-hidden border border-line bg-surface">
                <picture>
                  <source
                    media="(max-width: 559px)"
                    srcSet={findingsSources([420, 840, 1260], theme)}
                    sizes="calc(100vw - 42px)"
                    width={420}
                    height={1028}
                  />
                  <img
                    loading="lazy"
                    src={`/images/exception-detail-720-${theme}.webp`}
                    srcSet={findingsSources([720, 1440, 2160], theme)}
                    sizes="(min-width: 1152px) 544px, (min-width: 1024px) calc(52.5vw - 61px), (min-width: 640px) calc(100vw - 50px), calc(100vw - 42px)"
                    alt="Sample exception detail showing a provisional finding and its source references"
                    width={720}
                    height={869}
                    className="block h-auto w-full"
                  />
                </picture>
              </div>
              <figcaption className="mt-2 text-xs text-muted">
                Sample finding detail from the public report · synthetic data
              </figcaption>
            </figure>
          </div>

          <ol className="border-t border-line">
            {capabilities.map((capability) => {
              const preview = capability.availability.startsWith('Preview');
              return (
                <li key={capability.id} className="grid grid-cols-[1.5rem_1fr] gap-2 border-b border-line py-4 lg:py-6 sm:grid-cols-[2.5rem_1fr]">
                  <span className="text-xs font-semibold tabular-nums text-muted">{capability.id}</span>
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-ink">{capability.title}</h3>
                      <span className={`text-xs font-semibold ${preview ? 'text-warn' : 'text-accent-ink'}`}>
                        {capability.availability}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{capability.description}</p>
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
