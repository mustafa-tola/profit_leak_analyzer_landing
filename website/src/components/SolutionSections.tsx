import { Link } from 'react-router-dom';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

const workflows = [
  { id: 'ecommerce', href: '/industries#ecommerce' },
  { id: 'freight', href: '/industries#freight' },
];

export function EcommerceSolution() {
  const t = useTranslation();

  return (
    <section id="industries" aria-labelledby="workflows-heading" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{t('solutions.eyebrow')}</p>
          <h2 id="workflows-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t('solutions.title')}
          </h2>
          <p className="mt-5 text-[15px] leading-7 text-muted">
            {t('solutions.description')}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {workflows.map((item, index) => (
            <article key={item.id} className="border border-line bg-surface p-6">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {t(indexedKey('solutions.items', index, '.label'))}
                </p>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                  {t(indexedKey('solutions.items', index, '.status'))}
                </p>
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink">
                {t(indexedKey('solutions.items', index, '.title'))}
              </h3>
              <p className="mt-3 text-sm leading-7 text-muted">
                {t(indexedKey('solutions.items', index, '.description'))}
              </p>
              <Link
                to={item.href}
                className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-accent-ink underline decoration-line underline-offset-4 hover:text-ink"
              >
                {t(indexedKey('solutions.items', index, '.linkLabel'))}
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
