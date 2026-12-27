import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MenuIcon, XIcon } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './Logo';
import { ButtonLink } from './ButtonLink';
import { navLinks } from '../data/navigation';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

function targetFor(href: string) {
  return href.startsWith('#') ? `/${href}` : href;
}

type NavbarProps = { theme: 'light' | 'dark'; onToggleTheme: () => void };

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const t = useTranslation();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur-sm md:bg-surface md:backdrop-filter-none" aria-label={t('nav.ariaBanner')}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-1 px-2 sm:gap-3 sm:px-6">
        <Logo compact />

        <nav aria-label={t('nav.ariaPrimary')} className="hidden items-center gap-5 xl:flex">
          {navLinks.map((link, index) => (
            <Link
              key={link.href}
              to={targetFor(link.href)}
              className="rounded-sm text-sm text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t(indexedKey('navigation.primary', index, '.label'))}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-3 md:shrink-0 xl:ms-0">
          <Link
            to="/app"
            className="hidden rounded-sm text-sm font-medium text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent xl:inline"
          >
            {t('brand.ctaSignIn')}
          </Link>
          {/* Keep preferences independent of the xl navigation and md CTA breakpoints. */}
          <div data-header-preferences="" className="contents md:visible md:flex md:shrink-0 md:items-center md:gap-3">
            <LanguageSelector />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
          <div className="hidden md:block">
            <ButtonLink href="/demo" size="md" variant="secondary" onClick={() => setOpen(false)}>
              {t('brand.ctaPrimary')}
            </ButtonLink>
          </div>
        </div>

        <button
          type="button"
          data-locale-ui="menu-toggle"
          ref={menuButtonRef}
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="mobile-primary-navigation"
          aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent xl:hidden"
        >
          {open ? <XIcon className="h-5 w-5" aria-hidden="true" /> : <MenuIcon className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-primary-navigation"
          aria-label={t('nav.ariaMobile')}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-surface px-5 pb-6 pt-2 sm:px-6 xl:hidden"
        >
          <ul className="divide-y divide-line">
            {navLinks.map((link, index) => (
              <li key={link.href}>
                <Link
                  to={targetFor(link.href)}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-[15px] text-ink"
                >
                  {t(indexedKey('navigation.primary', index, '.label'))}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/app"
                onClick={() => setOpen(false)}
                className="block py-3 text-[15px] text-ink"
              >
                {t('brand.ctaSignIn')}
              </Link>
            </li>
            <li className="md:hidden">
              <Link to="/demo" onClick={() => setOpen(false)} className="block py-3 text-[15px] text-ink">
                {t('brand.ctaPrimary')}
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
