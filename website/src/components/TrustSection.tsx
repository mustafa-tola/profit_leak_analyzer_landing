import { principles } from '../data/principles';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

export function TrustSection() {
  const t = useTranslation();

  return (
    <section id="trust" aria-labelledby="trust-heading" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-18 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{t('trust.eyebrow')}</p>
            <h2 id="trust-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t('trust.title')}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              {t('trust.description')}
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
                    <h3 className="text-base font-semibold text-ink">
                      {t(indexedKey('trust.principles', index, '.title'))}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
                      {t(indexedKey('trust.principles', index, '.description'))}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
