import { ButtonLink } from './ButtonLink';
import { SectionHeader } from './SectionHeader';
import { useTranslation } from '../i18n/useTranslation';

export function AskForQuote() {
  const t = useTranslation();

  return (
    <section
      id="ask-for-quote"
      aria-labelledby="ask-for-quote-heading"
      className="border-b border-line bg-surface py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="ask-for-quote-heading"
          eyebrow={t('quote.eyebrow')}
          title={t('quote.title')}
          description={t('quote.description')}
        />

        <div className="mt-8 border border-line bg-canvas p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm leading-7 text-muted">
                {t('qualifications.invitationOnly')} {t('qualifications.volumeAndAccess')}
              </p>
              <p className="text-sm leading-7 text-muted">
                {t('qualifications.onlineRequestsClosed')} {t('quote.closedDetail')}
              </p>
            </div>
            <div className="shrink-0">
              <ButtonLink href="/#request-demo" variant="primary" size="lg">
                {t('quote.cta')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
