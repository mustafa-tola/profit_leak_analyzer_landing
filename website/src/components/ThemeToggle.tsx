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
      onClick={onToggle}
      aria-label={isDark ? t('footer.switchToLight') : t('footer.switchToDark')}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      
      {isDark ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
    </button>);

}