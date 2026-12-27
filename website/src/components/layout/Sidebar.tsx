import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileUp,
  History,
  ShieldAlert,
  FileCheck,
  FileText,
  Settings,
  HelpCircle,
  User,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { useTranslation, type MessageKey } from '../../i18n/useTranslation';
import { Badge } from '../ui/Badge';

type SidebarItem = {
  id: string;
  labelKey: MessageKey;
  icon: React.ReactNode;
  badge?: number | string;
};

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'dashboard', labelKey: 'workspace.nav.dashboard', icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> },
  { id: 'upload', labelKey: 'workspace.nav.upload', icon: <FileUp className="h-4 w-4" aria-hidden="true" /> },
  { id: 'exceptions', labelKey: 'workspace.nav.exceptions', icon: <ShieldAlert className="h-4 w-4" aria-hidden="true" /> },
  { id: 'settlements', labelKey: 'workspace.nav.settlements', icon: <FileCheck className="h-4 w-4" aria-hidden="true" /> },
  { id: 'reports', labelKey: 'workspace.nav.reports', icon: <FileText className="h-4 w-4" aria-hidden="true" /> },
  { id: 'history', labelKey: 'workspace.nav.history', icon: <History className="h-4 w-4" aria-hidden="true" /> },
];

interface SidebarProps {
  accountLabel: string;
  orgLabel: string;
  activeView: string;
  onViewChange: (id: string) => void;
  onClose?: () => void;
  isMobile?: boolean;
}

export function Sidebar({
  accountLabel,
  orgLabel,
  activeView,
  onViewChange,
  onClose,
  isMobile = false,
}: SidebarProps) {
  const t = useTranslation();
  const location = useLocation();

  const isActive = (id: string) => activeView === id || location.pathname === `/app/${id}`;

  const mobileClasses = isMobile ? 'h-full max-w-full overflow-y-auto' : '';

  return (
    <aside className={`sidebar ${mobileClasses}`}>
      <div className="flex items-center gap-2 px-3 py-3.5 border-b border-line/30">
        {isMobile && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
            aria-label={t('workspace.nav.closeNavigation')}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <LogoMark />
        <span className="font-display font-semibold text-lg tracking-tight text-ink dark:text-white">{t('workspace.brand.wordmark')}</span>
      </div>

      <nav className="sidebar-nav p-2" aria-label={t('workspace.nav.mainAria')}>
        {SIDEBAR_ITEMS.map((item) => {
          const active = isActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onViewChange(item.id);
                onClose?.();
              }}
              className={`w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] font-medium transition text-start ${
                active
                  ? 'bg-accent-soft text-accent-ink dark:bg-accent/30 dark:text-accent shadow-sm'
                  : 'text-muted hover:bg-subtle hover:text-ink dark:text-muted/60 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              {item.icon}
              <span>{t(item.labelKey)}</span>
              {item.badge !== undefined && (
                <Badge variant="partial" className="ms-auto">
                  {item.badge}
                </Badge>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          onClick={() => {
            onViewChange('settings');
            onClose?.();
          }}
          className={`w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] font-medium transition text-start ${
            activeView === 'settings'
              ? 'bg-accent-soft text-accent-ink dark:bg-accent/30 dark:text-accent shadow-sm'
              : 'text-muted hover:bg-subtle hover:text-ink dark:text-muted/60 dark:hover:bg-white/10 dark:hover:text-white'
          }`}
          aria-current={activeView === 'settings' ? 'page' : undefined}
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          {t('workspace.nav.settings')}
        </button>
        <button
          type="button"
          onClick={() => {
            onViewChange('help');
            onClose?.();
          }}
          className={`w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] font-medium transition text-start ${
            activeView === 'help'
              ? 'bg-accent-soft text-accent-ink dark:bg-accent/30 dark:text-accent shadow-sm'
              : 'text-muted hover:bg-subtle hover:text-ink dark:text-muted/60 dark:hover:bg-white/10 dark:hover:text-white'
          }`}
          aria-current={activeView === 'help' ? 'page' : undefined}
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          {t('workspace.nav.help')}
        </button>
      </div>

      <div className="px-2 pb-2">
        <Link
          to="/industries"
          onClick={onClose}
          className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] font-medium text-muted transition hover:bg-subtle hover:text-ink dark:text-muted/60 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <ArrowLeftRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          {t('workspace.nav.allIndustries')}
        </Link>
      </div>

      <div className="px-2 py-3 border-t border-line/30">
        <div className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2.5 bg-accent/20 dark:bg-accent/10">
          <User className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink dark:text-white">{accountLabel}</p>
            <p className="text-xs text-muted">{orgLabel}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function LogoMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 220 160" aria-hidden="true" className="shrink-0">
      <g transform="translate(27 30)">
        <path fill="#0B1F44" d="M0 100 L37 43 H65 L28 100 Z" />
        <path fill="#14B8A6" d="M40 100 L83 24 H111 L68 100 Z" />
        <path fill="#10B981" d="M80 100 L137 0 H165 L108 100 Z" />
      </g>
    </svg>
  );
}
