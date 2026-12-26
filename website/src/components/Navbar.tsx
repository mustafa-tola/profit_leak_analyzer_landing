import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MenuIcon, XIcon } from 'lucide-react';
import { Logo } from './Logo';
import { ButtonLink } from './ButtonLink';
import { navLinks } from '../data/navigation';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

function targetFor(href: string) {
  return href.startsWith('#') ? `/${href}` : href;
}

export function Navbar() {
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
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur-sm" aria-label={t('nav.ariaBanner')}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
        <Logo compact />

        <nav aria-label={t('nav.ariaPrimary')} className="hidden items-center gap-7 lg:flex">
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

        <div className="ms-auto flex items-center gap-4 lg:ms-0">
          <Link
            to="/app"
            className="hidden rounded-sm text-sm font-medium text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:inline"
          >
            {t('brand.ctaSignIn')}
          </Link>
          <ButtonLink href="/demo" size="md" variant="secondary" onClick={() => setOpen(false)}>
            {t('brand.ctaPrimary')}
          </ButtonLink>
        </div>

        <button
          type="button"
          data-locale-ui="menu-toggle"
          ref={menuButtonRef}
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="mobile-primary-navigation"
          aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
        >
          {open ? <XIcon className="h-5 w-5" aria-hidden="true" /> : <MenuIcon className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-primary-navigation"
          aria-label={t('nav.ariaMobile')}
          className="border-t border-line bg-surface px-5 pb-6 pt-2 sm:px-6 lg:hidden"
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
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
