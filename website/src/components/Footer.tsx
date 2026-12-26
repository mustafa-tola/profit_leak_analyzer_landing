import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';
import { footerLinks } from '../data/navigation';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

const linkClass =
  'text-sm text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm';

type FooterProps = { theme: 'light' | 'dark'; onToggleTheme: () => void };

function targetFor(href: string) {
  return href.startsWith('#') ? `/${href}` : href;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  const t = useTranslation();

  return (
    <footer className="bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <div className="grid gap-10 border-b border-line pb-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
              {t('footer.description')}
            </p>
          </div>

          <nav aria-label={t('footer.ariaSite')}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t('footer.siteHeading')}</h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.map((link, index) => (
                <li key={link.href}>
                  <Link to={targetFor(link.href)} className={linkClass}>
                    {t(indexedKey('navigation.footer', index, '.label'))}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t('footer.ariaLegal')}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t('footer.legalHeading')}</h2>
            <ul className="mt-4 space-y-3">
              <li><Link to="/privacy" className={linkClass}>{t('footer.privacyPolicy')}</Link></li>
              <li><Link to="/terms" className={linkClass}>{t('footer.termsOfService')}</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t('footer.contactHeading')}</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>
                <Link to="/#request-demo" className={linkClass}>{t('footer.requestAccess')}</Link>
              </li>
              <li className="leading-6">{t('footer.invitationOnly')}</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 text-xs leading-6 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.copyright')}</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>{t('footer.exampleFigures')}</p>
            <LanguageSelector />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    </footer>
  );
}
