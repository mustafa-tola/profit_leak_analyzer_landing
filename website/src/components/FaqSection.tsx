import { useState } from 'react';
import { PlusIcon } from 'lucide-react';
import { faqs } from '../data/faqs';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const t = useTranslation();

  return (
    <section id="faqs" aria-labelledby="faqs-heading" className="border-b border-line bg-surface py-14 sm:py-18 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{t('faqs.eyebrow')}</p>
          <h2 id="faqs-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t('faqs.title')}
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-muted">
            {t('faqs.description')}
          </p>
        </div>

        <ul className="border-t border-line">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;
            return (
              <li key={faq.question} className="border-b border-line">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-start justify-between gap-6 py-5 text-start text-[15px] font-medium text-ink"
                  >
                    <span className="max-w-2xl">{t(indexedKey('faqs.items', index, '.question'))}</span>
                    <PlusIcon
                      className={`mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-45' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="max-w-2xl pb-6 text-sm leading-7 text-muted"
                  >
                    {t(indexedKey('faqs.items', index, '.answer'))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
