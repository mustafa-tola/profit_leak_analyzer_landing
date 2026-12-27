import React from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { AlertCircle, ArrowRight, Bell, FileText, LogOut, ShieldCheck, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import { useTranslation } from '../../i18n/useTranslation';
import { apiUrl } from '../../lib/api';

interface SettingsViewProps {
  sellerId?: string;
  onViewChange: (id: string) => void;
}

interface SettingsSectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export function SettingsView({ sellerId, onViewChange }: SettingsViewProps) {
  const t = useTranslation();
  const { signOut } = useAuth();
  const { user } = useUser();

  return (
    <div className="max-w-2xl space-y-6">
      <SettingsSection
        title={t('workspace.views.settingsView.accountTitle')}
        description={t('workspace.views.settingsView.accountDescription')}
        icon={<User className="h-5 w-5" aria-hidden="true" />}
      >
        <SettingRow label={t('workspace.views.settingsView.signedInAs')} value={user?.primaryEmailAddress?.emailAddress ?? user?.username ?? user?.id ?? t('workspace.signIn.signedInUser')} />
        <SettingRow label={t('workspace.views.settingsView.userId')} value={user?.id ?? '—'} />
        <SettingRow label={t('workspace.views.settingsView.accountId')} value={sellerId ?? t('workspace.views.settingsView.accountIdFallback')} />
        <SettingRow label={t('workspace.views.settingsView.accountManagement')} value={t('workspace.views.settingsView.accountManagementValue')} />
      </SettingsSection>

      <SettingsSection
        title={t('workspace.views.settingsView.securityTitle')}
        description={t('workspace.views.settingsView.securityDescription')}
        icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
      >
        <SettingRow label={t('workspace.views.settingsView.authentication')} value={t('workspace.views.settingsView.authenticationValue')} />
        <SettingRow label={t('workspace.views.settingsView.accountAuthorization')} value={t('workspace.views.settingsView.accountAuthorizationValue')} />
        <SettingRow label={t('workspace.views.settingsView.dataAccess')} value={t('workspace.views.settingsView.dataAccessValue')} />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
          <div>
            <p className="text-sm font-medium text-ink">{t('workspace.views.settingsView.endSession')}</p>
            <p className="text-xs text-muted">{t('workspace.views.settingsView.endSessionDescription')}</p>
          </div>
          <Button variant="secondary" size="sm" startIcon={<LogOut className="h-4 w-4" aria-hidden="true" />} onClick={() => void signOut()}>
            {t('workspace.views.settingsView.signOut')}
          </Button>
        </div>
      </SettingsSection>

      <SettingsSection
        title={t('workspace.views.settingsView.workspaceTitle')}
        description={t('workspace.views.settingsView.workspaceDescription')}
        icon={<FileText className="h-5 w-5" aria-hidden="true" />}
      >
        <SettingRow label={t('workspace.views.settingsView.apiEndpoint')} value={apiUrl()} />
        <SettingRow label={t('workspace.views.settingsView.exports')} value={t('workspace.views.settingsView.exportsValue')} />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
          <div>
            <p className="text-sm font-medium text-ink">{t('workspace.views.settingsView.needHelp')}</p>
            <p className="text-xs text-muted">{t('workspace.views.settingsView.needHelpDescription')}</p>
          </div>
          <Button variant="ghost" size="sm" endIcon={<ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />} onClick={() => onViewChange('help')}>
            {t('workspace.nav.help')}
          </Button>
        </div>
      </SettingsSection>

      <Card>
        <CardBody>
          <div className="flex items-start gap-3 rounded-lg border border-warn/30 bg-warn-soft/40 px-4 py-3 text-sm text-muted">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
            <p>
              {t('workspace.views.settingsView.prototypeNotice')}
            </p>
          </div>
        </CardBody>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted">
        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
        {t('workspace.views.settingsView.alertsNote')}
      </p>
    </div>
  );
}

function SettingsSection({ title, description, icon, children }: SettingsSectionProps) {
  return (
    <Card>
      <div className="px-5 py-4 sm:px-6 sm:py-4.5 border-b border-line">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2E8F0] text-[#0B1F44]">{icon}</div>
          <div>
            <h3 className="font-display text-base font-semibold text-ink sm:text-lg">{title}</h3>
            <p className="mt-0.5 text-sm text-muted">{description}</p>
          </div>
        </div>
      </div>
      <CardBody className="space-y-3">{children}</CardBody>
    </Card>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 transition hover:bg-[#F1F5F9]">
      <span className="text-sm font-medium text-ink">{label}</span>
      <p className="max-w-xs truncate text-end text-sm text-muted" title={value}>{value}</p>
    </div>
  );
}
