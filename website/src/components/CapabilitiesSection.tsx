import { indexedKey, useTranslation } from '../i18n/useTranslation';

export function CapabilitiesSection({ theme }: { theme: 'light' | 'dark' }) {
  const t = useTranslation();

  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.42fr_0.58fr] lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{t('capabilities.eyebrow')}</p>
            <h2 id="capabilities-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t('capabilities.title')}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              {t('capabilities.description')}
            </p>

            <figure className="mt-10 hidden lg:block">
              <div className="overflow-hidden border border-line bg-canvas">
                <img
                  loading="lazy"
                  src={`/images/exception-detail-720-${theme}.webp`}
                  srcSet={`/images/exception-detail-720-${theme}.webp 720w, /images/exception-detail-1440-${theme}.webp 1440w`}
                  sizes="420px"
                  alt={t('capabilities.figureAlt')}
                  width={720}
                  height={869}
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-muted">{t('capabilities.figureCaption')}</figcaption>
            </figure>
          </div>

          <div className="border-t border-line">
            {[0, 1, 2].map((index) => (
              <article key={index} className="grid gap-3 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                <p className="font-display text-sm tabular-nums text-muted">{t(indexedKey('capabilities.items', index, '.id'))}</p>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                      {t(indexedKey('capabilities.items', index, '.title'))}
                    </h3>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                      {t(indexedKey('capabilities.items', index, '.status'))}
                    </p>
                  </div>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
                    {t(indexedKey('capabilities.items', index, '.description'))}
                  </p>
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
                  alt={t('capabilities.figureAlt')}
                  width={720}
                  height={869}
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-muted">{t('capabilities.figureCaption')}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
