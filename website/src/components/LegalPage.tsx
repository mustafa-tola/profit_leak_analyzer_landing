import { Link } from 'react-router-dom';
import { ArrowLeftIcon, FileTextIcon } from 'lucide-react';
import { privacyPolicy, termsOfService } from '../data/legal';
import { indexedKey, useTranslation, type MessageKey } from '../i18n/useTranslation';

type LegalDocumentKey = 'privacy' | 'terms';

type LegalPageProps = {
  documentKey: LegalDocumentKey;
  relatedKey: 'footer.privacyPolicy' | 'footer.termsOfService';
  relatedTo: string;
};

const legalDocuments = { privacy: privacyPolicy, terms: termsOfService };

/** Builds a catalog key for the approved legal document structure. */
function legalKey(path: string): MessageKey {
  return path as MessageKey;
}

export function LegalPage({ documentKey, relatedKey, relatedTo }: LegalPageProps) {
  const t = useTranslation();
  const prefix = `legal.documents.${documentKey}`;
  const document = legalDocuments[documentKey];

  return (
    <main className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted transition-colors duration-150 ease-out hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">

          <ArrowLeftIcon className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          {t('legal.backToHome')}
        </Link>

        <header className="mt-8 max-w-3xl">
          <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t(legalKey(`${prefix}.title`))}</h1>
          <p className="mt-3 text-sm text-muted">{t('legal.lastUpdated', { date: t(legalKey(`${prefix}.lastUpdated`)) })}</p>
          <p className="mt-6 text-lg leading-relaxed text-muted">{t(legalKey(`${prefix}.intro`))}</p>
          <p className="mt-6 rounded-xl border border-warn/30 bg-warn-soft px-4 py-3 text-sm text-warn">
            {t('legal.notice')}
          </p>
        </header>

        <div className="mt-14 grid gap-12 border-t border-line pt-12 lg:grid-cols-[220px_1fr] lg:gap-16">
          <nav aria-label={t('legal.onThisPage')} className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-sm font-semibold text-ink">{t('legal.onThisPage')}</p>
              <ul className="mt-4 space-y-2.5 border-s border-line">
                {document.sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="-ms-px block border-s border-transparent ps-4 text-sm text-muted transition-colors duration-150 ease-out hover:border-ink hover:text-ink">
                      {t(indexedKey(`${prefix}.sections`, index, '.heading'))}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <article className="max-w-3xl space-y-10">
            {document.sections.map((section, index) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`}>
                <h2 id={`${section.id}-heading`} className="text-xl font-semibold tracking-tight text-ink">
                  {t(indexedKey(`${prefix}.sections`, index, '.heading'))}
                </h2>
                {section.paragraphs.map((paragraph, paragraphIndex) => (
                  <p key={paragraph} className="mt-3 leading-relaxed text-muted">
                    {t(indexedKey(`${prefix}.sections[${index}].paragraphs`, paragraphIndex))}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-3 list-disc space-y-2 ps-5 leading-relaxed text-muted marker:text-line">
                    {section.bullets.map((bullet, bulletIndex) => (
                      <li key={bullet}>{t(indexedKey(`${prefix}.sections[${index}].bullets`, bulletIndex))}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-5 py-4">
              <FileTextIcon className="h-5 w-5 shrink-0 text-accent-ink" aria-hidden="true" />
              <p className="text-sm text-muted">
                {t('legal.alsoSeeBefore')}{' '}
                <Link to={relatedTo} className="font-medium text-accent-ink underline-offset-4 hover:underline">
                  {t(relatedKey)}
                </Link>
                .
              </p>
            </div>
          </article>
        </div>
      </div>
    </main>);
}
