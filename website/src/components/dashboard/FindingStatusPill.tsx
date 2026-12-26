import type { ReactNode } from 'react';
import { AlertCircle, Clock3, TriangleAlert } from 'lucide-react';
import type { FindingStatus } from '../../data/dashboard';
import { useTranslation } from '../../i18n/useTranslation';
import { Badge } from '../ui/Badge';

const variantMap: Record<FindingStatus, 'clean' | 'partial' | 'error' | 'neutral' | 'info'> = {
  Provisional: 'partial',
  'Needs review': 'partial',
  Overdue: 'error',
};

const iconMap: Record<FindingStatus, ReactNode> = {
  Provisional: <Clock3 className="hidden h-3 w-3 shrink-0 sm:block" aria-hidden="true" />,
  'Needs review': <AlertCircle className="hidden h-3 w-3 shrink-0 sm:block" aria-hidden="true" />,
  Overdue: <TriangleAlert className="hidden h-3 w-3 shrink-0 sm:block" aria-hidden="true" />,
};

const statusKeyMap: Record<FindingStatus, 'workspace.dashboard.statuses.provisional' | 'workspace.dashboard.statuses.needsReview' | 'workspace.dashboard.statuses.overdue'> = {
  Provisional: 'workspace.dashboard.statuses.provisional',
  'Needs review': 'workspace.dashboard.statuses.needsReview',
  Overdue: 'workspace.dashboard.statuses.overdue',
};

export function FindingStatusPill({ status }: { status: FindingStatus }) {
  const t = useTranslation();
  return (
    <Badge variant={variantMap[status]} className="max-w-full gap-1.5 !px-1.5 leading-tight sm:!px-2.5" title={t('workspace.dashboard.statuses.title', { status: t(statusKeyMap[status]) })}>
      {iconMap[status]}
      {t(statusKeyMap[status])}
    </Badge>
  );
}
