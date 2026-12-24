import { LOCALES } from '../i18n/locales';
import { useLocale } from '../i18n/localeContext';
import { isPublishedLocale } from '../i18n/translations';

/**
 * Plain-language language selector for the footer.
 *
 * All supported languages are visible so owners can see what is planned, but
 * only approved languages can be chosen. Unapproved options are disabled and
 * every selection still resolves through the translation approval gate.
 */
export function LanguageSelector() {
  const { locale, setLocale } = useLocale();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="language-select" className="text-xs font-medium text-muted">
        Language
      </label>
      <select
        id="language-select"
        value={locale}
        aria-describedby="language-help"
        onChange={(event) => setLocale(event.target.value)}
        className="form-select w-auto min-w-[10rem] py-1.5 text-xs"
      >
        {LOCALES.map((option) => {
          const available = isPublishedLocale(option.code);
          return (
            <option key={option.code} value={option.code} disabled={!available}>
              {available ? option.englishName : `${option.englishName} (coming soon)`}
            </option>
          );
        })}
      </select>
      <p id="language-help" className="text-xs text-muted">
        More languages coming soon.
      </p>
    </div>
  );
}
