import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListChecks, TableProperties, UploadCloud } from 'lucide-react';

const FREIGHT_NAV_ITEMS = [
  { to: '/app/freight/import', label: 'Import', icon: UploadCloud },
  { to: '/app/freight/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/freight/jobs', label: 'Jobs', icon: TableProperties },
  { to: '/app/freight/findings', label: 'Findings', icon: ListChecks },
] as const;

export function FreightNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Freight preview sections" className="border-b border-line bg-surface">
      <ul className="mx-auto flex max-w-7xl flex-wrap gap-1 px-4 py-2 sm:px-6">
        {FREIGHT_NAV_ITEMS.map((item) => {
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
                <span>{item.label}</span>
                {current && <span className="text-[11px] font-semibold uppercase tracking-wide">Current</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
