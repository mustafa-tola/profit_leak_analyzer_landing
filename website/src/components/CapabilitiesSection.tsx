const capabilities = [
  {
    id: '01',
    title: 'Payment check',
    status: 'Available for e-commerce',
    description: 'Compare what you should receive with what was paid. See matched, missing, and different amounts.',
  },
  {
    id: '02',
    title: 'Items to review',
    status: 'Available for e-commerce',
    description: 'Late, partial, or unexpected charges are listed with the original row so you can check them.',
  },
  {
    id: '03',
    title: 'Job profit check',
    status: 'Freight preview',
    description: 'Compare expected and recorded money for each freight job. See balances from the same records.',
  },
];

export function CapabilitiesSection({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.42fr_0.58fr] lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">What you can see</p>
            <h2 id="capabilities-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Clear numbers. Clear source.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              See what was expected, what was recorded, what is missing, and which row it came from.
            </p>

            <figure className="mt-10 hidden lg:block">
              <div className="overflow-hidden border border-line bg-canvas">
                <img
                  loading="lazy"
                  src={`/images/exception-detail-720-${theme}.webp`}
                  srcSet={`/images/exception-detail-720-${theme}.webp 720w, /images/exception-detail-1440-${theme}.webp 1440w`}
                  sizes="420px"
                  alt="Sample item showing the amount, status, and source row for a difference."
                  width={720}
                  height={869}
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-muted">Sample item. Example data.</figcaption>
            </figure>
          </div>

          <div className="border-t border-line">
            {capabilities.map((capability) => (
              <article key={capability.id} className="grid gap-3 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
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
                  alt="Sample item showing the amount, status, and source row for a difference."
                  width={720}
                  height={869}
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-muted">Sample item. Example data.</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
