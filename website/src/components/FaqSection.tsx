import { useState } from 'react';
import { SectionHeader } from './SectionHeader';
import { PlusIcon } from 'lucide-react';
import { faqs } from '../data/faqs';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faqs" aria-labelledby="faqs-heading" className="border-t border-line py-10 sm:py-14 lg:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <SectionHeader
          id="faqs-heading"
          title="Frequently asked questions"
          description="Supported workflows, required files, provisional findings and invitation-only access."
        />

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
                    className="flex w-full items-center justify-between gap-5 py-4 text-left text-[15px] font-semibold text-ink"
                  >
                    {faq.question}
                    <PlusIcon
                      className={`h-4 w-4 shrink-0 text-muted ${isOpen ? 'rotate-45' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 text-sm leading-relaxed text-muted"
                  >
                    {faq.answer}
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
