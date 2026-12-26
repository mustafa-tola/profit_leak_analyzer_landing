import { ArrowRightIcon } from 'lucide-react';
import { ButtonLink } from './ButtonLink';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

export function Hero({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  const t = useTranslation();

  return (
    <section id="top" aria-labelledby="hero-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="min-w-0">
            <p className="text-[13px] font-medium tracking-wide text-accent-ink">{t('brand.heroEyebrow')}</p>
            <h1
              id="hero-heading"
              className="mt-5 max-w-3xl font-display text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[4rem]"
            >
              {t('brand.heroHeading')}
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-8 text-muted">{t('brand.heroBody')}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/demo" size="lg">
                {t('brand.ctaPrimary')}
                <ArrowRightIcon className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/#request-demo" size="lg" variant="secondary">
                {t('brand.ctaSecondary')}
              </ButtonLink>
            </div>

            <p className="mt-5 max-w-lg text-sm leading-6 text-muted">{t('brand.heroSupporting')}</p>

            <dl className="mt-10 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <div key={index}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    {t(indexedKey('hero.proofPoints', index, '.label'))}
                  </dt>
                  <dd className="mt-2 text-sm leading-6 text-ink">
                    {t(indexedKey('hero.proofPoints', index, '.value'))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="min-w-0 lg:pt-4">
            <div className="overflow-hidden border border-line bg-canvas shadow-[0_24px_60px_-40px_rgba(11,31,68,0.35)]">
              <div className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3">
                <p className="text-xs font-medium text-muted">{t('hero.sampleReport')}</p>
                <p className="text-xs text-muted">{t('qualifications.sampleData')}</p>
              </div>
              <img
                src={`/images/sample-report-${theme}.webp`}
                srcSet={`/images/sample-report-${theme}.webp 512w, ` +
                  [768, 1024, 1536, 2304].map(width => `/images/sample-report-${width}-${theme}.webp ${width}w`).join(', ')}
                sizes="(min-width: 1024px) 560px, (min-width: 640px) calc(100vw - 50px), calc(100vw - 42px)"
                alt={t('hero.reportAlt')}
                width={1024}
                height={648}
                className="block h-auto w-full"
                loading="eager"
              />
            </div>
            <figcaption className="mt-3 text-xs leading-5 text-muted">
              {t('qualifications.figuresAreExamples')}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
