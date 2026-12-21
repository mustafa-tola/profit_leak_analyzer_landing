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
    <footer className="bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <div className="grid gap-10 border-b border-line pb-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
              Reconciliation software for e-commerce and freight operations. Compare expected and recorded amounts, then review the rows that do not match.
            </p>
          </div>

          <nav aria-label="Site">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Site</h2>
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
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Legal</h2>
            <ul className="mt-4 space-y-3">
              <li><Link to="/privacy" className={linkClass}>Privacy Policy</Link></li>
              <li><Link to="/terms" className={linkClass}>Terms of Service</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>
                <Link to="/#request-demo" className={linkClass}>Request access</Link>
              </li>
              <li>
                <Link to="/demo" className={linkClass}>View sample report</Link>
              </li>
              <li className="leading-6">For onboarding questions, use the request form.</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 text-xs leading-6 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright 2026 Marginovia. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p>Sample figures are synthetic. Flagged items need review before action.</p>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    </footer>
  );
}


