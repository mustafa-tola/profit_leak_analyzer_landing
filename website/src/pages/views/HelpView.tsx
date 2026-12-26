import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Download, FileText, ShieldCheck, Upload } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import { indexedKey, useTranslation, type Translate } from '../../i18n/useTranslation';
import type { MessageKey } from '../../i18n/useTranslation';

interface HelpViewProps {
  onViewChange: (id: string) => void;
  onExport: () => void;
}

interface HelpArticle {
  id: string;
  index: number;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  contentCount: number;
  icon: ReactNode;
}

const articles: HelpArticle[] = [
  {
    id: 'getting-started',
    index: 0,
    titleKey: 'workspace.views.helpView.articles[0].title',
    descriptionKey: 'workspace.views.helpView.articles[0].description',
    contentCount: 4,
    icon: <Upload className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'exceptions',
    index: 1,
    titleKey: 'workspace.views.helpView.articles[1].title',
    descriptionKey: 'workspace.views.helpView.articles[1].description',
    contentCount: 3,
    icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'formats',
    index: 2,
    titleKey: 'workspace.views.helpView.articles[2].title',
    descriptionKey: 'workspace.views.helpView.articles[2].description',
    contentCount: 4,
    icon: <FileText className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'isolation',
    index: 3,
    titleKey: 'workspace.views.helpView.articles[3].title',
    descriptionKey: 'workspace.views.helpView.articles[3].description',
    contentCount: 3,
    icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: 'findings',
    index: 4,
    titleKey: 'workspace.views.helpView.articles[4].title',
    descriptionKey: 'workspace.views.helpView.articles[4].description',
    contentCount: 3,
    icon: <FileText className="h-4 w-4" aria-hidden="true" />,
  },
];

export function HelpView({ onViewChange, onExport }: HelpViewProps) {
  const t = useTranslation();
  const [openArticle, setOpenArticle] = useState<string | null>(null);

  const openFormats = () => {
    setOpenArticle('formats');
    document.getElementById('help-formats')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px] lg:gap-6">
      <div className="space-y-5">
        <div className="rounded-lg border border-line bg-surface shadow-soft p-5 sm:p-6">
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{t('workspace.nav.help')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {t('workspace.views.helpView.intro')}
          </p>
        </div>

        <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">{t('workspace.views.helpView.knowledgeBase')}</h2>
        <div className="space-y-3">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              open={openArticle === article.id}
              onToggle={() => setOpenArticle((current) => (current === article.id ? null : article.id))}
              t={t}
            />
          ))}
        </div>

        <Card>
          <CardBody className="pb-4">
            <h3 className="font-display text-base font-semibold text-ink sm:text-lg">{t('workspace.views.helpView.stillNeedHelp')}</h3>
            <p className="mt-1 text-sm text-muted">
              {t('workspace.views.helpView.stillNeedHelpBody')}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                to="/privacy"
                className="inline-flex items-center justify-center gap-2 rounded-[9px] action-fill px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                {t('workspace.views.helpView.privacyTerms')}
              </Link>
              <Button variant="ghost" size="sm" onClick={openFormats}>
                {t('workspace.views.helpView.fileFormatGuide')}
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      <aside className="space-y-5">
        <Card>
          <CardBody>
            <h2 className="font-display text-base font-semibold text-ink sm:text-lg">{t('workspace.views.helpView.quickActions')}</h2>
            <div className="mt-4 space-y-3">
              <QuickAction label={t('workspace.views.helpView.quickUploadLabel')} hint={t('workspace.views.helpView.quickUploadHint')} icon={<Upload className="h-4 w-4" aria-hidden="true" />} onClick={() => onViewChange('upload')} />
              <QuickAction label={t('workspace.views.helpView.quickHistoryLabel')} hint={t('workspace.views.helpView.quickHistoryHint')} icon={<FileText className="h-4 w-4" aria-hidden="true" />} onClick={() => onViewChange('history')} />
              <QuickAction label={t('workspace.views.helpView.quickExportLabel')} hint={t('workspace.views.helpView.quickExportHint')} icon={<Download className="h-4 w-4" aria-hidden="true" />} onClick={onExport} />
              <QuickAction label={t('workspace.views.helpView.quickSettingsLabel')} hint={t('workspace.views.helpView.quickSettingsHint')} icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />} onClick={() => onViewChange('settings')} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h2 className="font-display text-base font-semibold text-ink sm:text-lg">{t('workspace.views.helpView.platformStatus')}</h2>
            <div className="mt-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#0B1F44]" aria-hidden="true" />
              <span className="text-xs font-medium text-ink">{t('workspace.views.helpView.prototypeWorkspace')}</span>
            </div>
            <p className="mt-2 text-xs text-muted">{t('workspace.views.helpView.platformStatusBody')}</p>
          </CardBody>
        </Card>
      </aside>
    </div>
  );
}

function ArticleCard({
  article,
  open,
  onToggle,
  t,
}: {
  article: HelpArticle;
  open: boolean;
  onToggle: () => void;
  t: Translate;
}) {
  const title = t(article.titleKey);
  return (
    <div id={`help-${article.id}`} className="rounded-lg border border-line bg-surface p-3 transition hover:bg-[#F1F5F9]">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2E8F0] text-[#0B1F44]">{article.icon}</div>
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-ink">{title}</h4>
          <p className="mt-0.5 text-sm text-muted">{t(article.descriptionKey)}</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="rounded-md p-1 text-[#B8CBD4] transition hover:text-[#0B1F44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          aria-label={t('workspace.views.helpView.readArticleAria', { title })}
          aria-expanded={open}
          aria-controls={`help-content-${article.id}`}
        >
          <ChevronRight
            className={`h-4 w-4 transition-transform rtl:-scale-x-100 ${open ? 'rotate-90 rtl:-rotate-90' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>
      {open ? (
        <ul id={`help-content-${article.id}`} className="mt-3 list-disc space-y-2 border-t border-line pt-3 ps-8 text-sm leading-relaxed text-muted">
          {Array.from({ length: article.contentCount }, (_, index) => (
            <li key={index}>{t(indexedKey(`workspace.views.helpView.articles[${article.index}].content`, index))}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function QuickAction({
  label,
  hint,
  icon,
  onClick,
}: {
  label: string;
  hint: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg border border-line bg-surface p-3 text-start transition hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2E8F0] text-[#0B1F44]">{icon}</div>
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
    </button>
  );
}
