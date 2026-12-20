import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { footerLinks } from '../data/navigation';

const linkClass =
  'text-sm text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm';

type FooterProps = { theme: 'light' | 'dark'; onToggleTheme: () => void };

function targetFor(href: string) {
  return href.startsWith('#') ? `/${href}` : href;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Marginovia reconciles expected and recorded amounts, surfaces provisional exceptions, and keeps the
              source rows attached for review.
            </p>
            <p className="mt-5 text-xs leading-relaxed text-muted">
              Invitation-only onboarding. Existing accounts can sign in; new customers request a demo.
            </p>
          </div>

          <nav aria-label="Site">
            <h2 className="text-sm font-semibold text-ink">Site</h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link to={targetFor(link.href)} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className="text-sm font-semibold text-ink">Legal</h2>
            <ul className="mt-4 space-y-3">
              <li>
                <Link to="/privacy" className={linkClass}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkClass}>
                  Terms of Service
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Marginovia. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p>Sample figures are synthetic and provisional findings are not confirmed losses.</p>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    </footer>
  );
}
