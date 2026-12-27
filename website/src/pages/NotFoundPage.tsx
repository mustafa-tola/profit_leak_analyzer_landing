import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n/useTranslation';

export function NotFoundPage() {
  const t = useTranslation();

  useEffect(() => {
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">{t('notFound.eyebrow')}</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {t('notFound.title')}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
        {t('notFound.body')}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link to="/" className="btn-primary">
          {t('notFound.backHome')}
        </Link>
        <Link to="/industries" className="btn-secondary">
          {t('notFound.seeWorkflows')}
        </Link>
      </div>
    </main>
  );
}
