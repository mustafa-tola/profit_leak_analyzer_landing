import { Link, useLocation } from 'react-router-dom';
import { ArrowLeftRight, LayoutDashboard, ListChecks, TableProperties, UploadCloud } from 'lucide-react';
import { indexedKey, useTranslation } from '../../../i18n/useTranslation';

const FREIGHT_NAV_ITEMS = [
  { to: '/app/freight/import', icon: UploadCloud },
  { to: '/app/freight/dashboard', icon: LayoutDashboard },
  { to: '/app/freight/jobs', icon: TableProperties },
  { to: '/app/freight/findings', icon: ListChecks },
] as const;

export function FreightNav() {
  const t = useTranslation();
  const { pathname } = useLocation();
  return (
    <nav aria-label={t('freight.nav.ariaSections')} className="border-b border-line bg-surface">
      <ul className="mx-auto flex w-full max-w-7xl flex-wrap justify-center gap-2 px-4 py-2 sm:justify-start sm:px-6 lg:px-8">
        {FREIGHT_NAV_ITEMS.map((item, index) => {
          const current = pathname === item.to;
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                aria-current={current ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-[9px] px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  current ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:bg-subtle hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(indexedKey('freight.nav.items', index))}</span>
              </Link>
            </li>
          );
        })}
        <li className="sm:ms-auto">
          <Link
            to="/industries"
            className="inline-flex min-h-11 items-center gap-2 rounded-[9px] px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('freight.nav.allIndustries')}</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
