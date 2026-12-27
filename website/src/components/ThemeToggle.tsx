import { MoonIcon, SunIcon } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';

type ThemeToggleProps = {theme: 'light' | 'dark';onToggle: () => void;};

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  const t = useTranslation();
  return (
    <button
      type="button"
      data-locale-ui="theme-toggle"
      onClick={() => {
        try {
          localStorage.setItem('marginovia.theme', isDark ? 'light' : 'dark');
        } catch {
          // The control still works when storage is blocked.
        }
        onToggle();
      }}
      title={isDark ? t('footer.switchToLight') : t('footer.switchToDark')}
      aria-label={isDark ? t('footer.switchToLight') : t('footer.switchToDark')}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-ink transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">

      {isDark ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
    </button>);

}