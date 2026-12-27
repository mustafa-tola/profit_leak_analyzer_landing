import { SampleFindingsTable } from '../components/SampleFindingsTable';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { reportTotals, freightSample } from '../data/sampleReport';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

type ChartLayerType = typeof import('../components/dashboard/ChartLayer').ChartLayer;

export function DemoPage({ isDark }: { isDark: boolean }) {
  const t = useTranslation();
  const [Layer, setLayer] = useState<ChartLayerType>();
  const [chartError, setChartError] = useState(false);

  useEffect(() => {
    let active = true;
    import('../components/dashboard/ChartLayer').then(
      (module) => { if (active) setLayer(() => module.ChartLayer); },
      () => { if (active) setChartError(true); },
    );
    return () => { active = false; };
  }, []);

  return (
    <main className="marketing-home">
      <section aria-labelledby="demo-heading" className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
              {t('demo.eyebrow')}
            </p>
            <h1 id="demo-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t('demo.title')}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
              {t('demo.body')}
            </p>
            <p className="mt-4 max-w-3xl border-s-2 border-warn ps-4 text-sm leading-relaxed text-muted">
              {t('demo.notice')}
            </p>
          </div>
          <div id="sample-summary" className="w-full max-w-lg bg-surface p-4 sm:p-7">
            <h2 className="text-base font-semibold text-ink">{t('demo.summaryTitle')}</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line text-base tabular-nums sm:text-xl">
              {[0, 1, 2].map((index) => {
                const label = t(indexedKey('demo.summaryLabels', index));
                const value = index === 0 ? reportTotals.expected : index === 1 ? reportTotals.settled : reportTotals.outstanding;
                return (
                  <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                    <dt className="text-muted">{label}</dt>
                    <dd className={index === 1 ? 'font-semibold text-accent-ink' : 'font-semibold text-ink'}>{value}</dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-5 flex flex-wrap justify-between gap-2 text-base font-semibold text-warn">
              {t('demo.provisional')} <span className="tabular-nums">{reportTotals.provisional}</span>
            </p>
            <p className="mt-1 text-sm text-muted">{t('demo.provisionalHint')}</p>
          </div>
        </div>
      </section>

      <section aria-label={t('demo.ariaDashboard')} className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
          <DashboardLayout
            isDark={isDark}
            Layer={Layer}
            status={chartError ? t('demo.chartUnavailable') : Layer ? undefined : t('demo.chartLoading')}
            screenshotId="sample-report"
            findingsId="sample-findings"
          />
        </div>
      </section>

      <section aria-labelledby="demo-trace-heading" className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <h2 id="demo-trace-heading" className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            {t('demo.traceHeading')}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            {t('demo.traceBody')}
          </p>
          <SampleFindingsTable />
          <p className="mt-4 text-xs leading-relaxed text-muted">
            {t('demo.traceFootnote')}
          </p>
        </div>
      </section>

      <section aria-labelledby="demo-freight-heading">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <h2 id="demo-freight-heading" className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            {t('demo.freightHeading')}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            {t('demo.freightBody')}
          </p>
          <dl className="mt-7 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              freightSample.fixture,
              freightSample.status,
              t('demo.comparableJobsValue', { count: freightSample.comparableJobs, total: freightSample.jobs }),
              freightSample.netVariance,
            ].map((value, index) => (
              <div key={index} className="bg-surface px-5 py-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{t(indexedKey('demo.freightLabels', index))}</dt>
                <dd className="mt-2 font-semibold tabular-nums text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted">
            <Link to="/" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
              {t('demo.returnHome')}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
