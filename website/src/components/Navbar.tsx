import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MenuIcon, XIcon } from 'lucide-react';
import { Logo } from './Logo';
import { ButtonLink } from './ButtonLink';
import { brand } from '../data/brand';
import { navLinks } from '../data/navigation';

function targetFor(href: string) {
  return href.startsWith('#') ? `/${href}` : href;
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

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
    <header className="sticky top-0 z-50 border-b border-line bg-surface" aria-label="Primary navigation">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <Logo compact />

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={targetFor(link.href)}
              className="rounded-sm text-sm font-medium text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <Link
            to="/app"
            className="hidden lg:inline rounded-sm text-sm font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {brand.cta.signIn}
          </Link>
          <ButtonLink href="/demo" size="md" onClick={() => setOpen(false)}>
            {brand.cta.primary}
          </ButtonLink>
        </div>

        <button
          type="button"
          ref={menuButtonRef}
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="mobile-primary-navigation"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
        >
          {open ? <XIcon className="h-5 w-5" aria-hidden="true" /> : <MenuIcon className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-primary-navigation"
          aria-label="Mobile"
          className="border-t border-line bg-surface px-5 pb-6 pt-2 sm:px-6 lg:hidden"
        >
          <ul className="divide-y divide-line">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  to={targetFor(link.href)}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-[15px] font-medium text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/app"
                onClick={() => setOpen(false)}
                className="block py-3 text-[15px] font-medium text-ink"
              >
                {brand.cta.signIn}
              </Link>
            </li>
          </ul>

        </nav>
      ) : null}
    </header>
  );
}
