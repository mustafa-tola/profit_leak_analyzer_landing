import { GlobeIcon } from 'lucide-react';
import { LOCALES } from '../i18n/locales';
import { useLocale } from '../i18n/localeContext';
import { isPublishedLocale } from '../i18n/translations';
import { useTranslation } from '../i18n/useTranslation';

/**
 * Plain-language language selector for the public header.
 *
 * All supported languages are visible so owners can see what is planned, but
 * only approved languages can be chosen. Unapproved options are disabled and
 * every selection still resolves through the translation approval gate.
 */
export function LanguageSelector() {
  const { locale, setLocale } = useLocale();
  const t = useTranslation();

  return (
    <div className="relative shrink-0">
      <label htmlFor="language-select" className="sr-only">
        {t('footer.languageLabel')}
      </label>
      <GlobeIcon aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink" />
      <select
        id="language-select"
        data-locale-ui="language"
        value={locale}
        aria-describedby="language-help"
        onChange={(event) => setLocale(event.target.value)}
        className="form-select header-language h-11 text-sm font-medium"
      >
        {LOCALES.map((option) => {
          const available = isPublishedLocale(option.code);
          return (
            <option key={option.code} value={option.code} disabled={!available}>
              {available ? option.englishName : `${option.englishName}${t('footer.languageComingSoon')}`}
            </option>
          );
        })}
      </select>
      <p id="language-help" className="sr-only">
        {t('footer.languageHelp')}
      </p>
    </div>
  );
}
