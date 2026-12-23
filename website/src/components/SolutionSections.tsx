import { Link } from 'react-router-dom';

const workflows = [
  {
    id: 'ecommerce',
    label: 'E-commerce sellers',
    title: 'Check courier payments against your orders.',
    description: 'See which payments arrived, which are missing, and which charges need a look.',
    status: 'Available',
    href: '/industries#ecommerce',
    linkLabel: 'See e-commerce details',
  },
  {
    id: 'freight',
    label: 'Freight forwarders',
    title: 'Check profit and balances for each job.',
    description: 'Compare expected and recorded money for each job. Preview uses sample data.',
    status: 'Preview',
    href: '/industries#freight',
    linkLabel: 'See freight details',
  },
];

export function EcommerceSolution() {
  return (
    <section id="industries" aria-labelledby="workflows-heading" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Two workflows</p>
          <h2 id="workflows-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Built for the work you do.
          </h2>
          <p className="mt-5 text-[15px] leading-7 text-muted">
            E-commerce and freight use different records. Marginovia keeps them separate so results are easy to follow.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {workflows.map((item) => (
            <article key={item.id} className="border border-line bg-surface p-6">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{item.label}</p>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{item.status}</p>
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{item.description}</p>
              <Link
                to={item.href}
                className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-accent-ink underline decoration-line underline-offset-4 hover:text-ink"
              >
                {item.linkLabel}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FreightSolution() {
  return null;
}
