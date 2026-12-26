import { useCallback, useEffect, useReducer, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { analyzeFreight } from '../../freight/index';
import { useTranslation } from '../../i18n/useTranslation';
import { FreightNav } from './components/FreightNav';
import { FreightPrototypeLabel } from './components/FreightPresentation';
import { loadFreightSample } from './freightSamples';
import { FreightDashboardScreen } from './screens/FreightDashboardScreen';
import { FreightFindingsScreen } from './screens/FreightFindingsScreen';
import { FreightImportScreen } from './screens/FreightImportScreen';
import { FreightJobsScreen } from './screens/FreightJobsScreen';
import { createInitialFreightState, freightReducer } from './freightState';

type FreightScreenKey = 'import' | 'dashboard' | 'jobs' | 'findings';

const SCREEN_PATHS: Record<FreightScreenKey, string> = {
  import: '/app/freight/import',
  dashboard: '/app/freight/dashboard',
  jobs: '/app/freight/jobs',
  findings: '/app/freight/findings',
};

function screenFromPath(pathname: string): FreightScreenKey {
  if (pathname === SCREEN_PATHS.import) return 'import';
  if (pathname === SCREEN_PATHS.jobs) return 'jobs';
  if (pathname === SCREEN_PATHS.findings) return 'findings';
  return 'dashboard';
}

export function FreightWorkspace({ isDark }: { isDark: boolean }) {
  const t = useTranslation();
  const [state, dispatch] = useReducer(freightReducer, undefined, createInitialFreightState);
  const location = useLocation();
  const navigate = useNavigate();
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (location.pathname === '/app/freight') {
      navigate('/app/freight/dashboard', { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const analyze = useCallback(() => {
    if (state.loading || timerRef.current !== null) return;
    dispatch({ type: 'ANALYSIS_STARTED' });
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      try {
        const outcome = analyzeFreight({ cutoff: state.cutoff, files: state.files });
        dispatch({ type: 'ANALYSIS_FINISHED', outcome });
        if (outcome.status !== 'BLOCKED') navigate(SCREEN_PATHS.dashboard);
      } catch {
        dispatch({
          type: 'ANALYSIS_FINISHED',
          outcome: { status: 'BLOCKED', diagnostics: [] },
        });
      }
    }, 250);
  }, [navigate, state.cutoff, state.files, state.loading]);

  const exploreSample = useCallback(() => {
    if (state.loading || timerRef.current !== null) return;
    const { files, inputNames, cutoff } = loadFreightSample();
    dispatch({ type: 'LOAD_SAMPLE', files, inputNames, cutoff });
    dispatch({ type: 'ANALYSIS_STARTED' });
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      try {
        const outcome = analyzeFreight({ cutoff, files });
        dispatch({ type: 'ANALYSIS_FINISHED', outcome });
        if (outcome.status !== 'BLOCKED') navigate(SCREEN_PATHS.dashboard);
      } catch {
        dispatch({
          type: 'ANALYSIS_FINISHED',
          outcome: { status: 'BLOCKED', diagnostics: [] },
        });
      }
    }, 250);
  }, [navigate, state.loading]);

  const screen = screenFromPath(location.pathname);

  return (
    <div data-theme={isDark ? 'dark' : 'light'} className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/industries" className="font-display text-lg font-semibold tracking-tight text-ink">
            {t('freight.workspace.brand')}
          </Link>
          <span className="text-sm text-muted" aria-hidden="true">
            /
          </span>
          <span className="text-sm font-medium text-ink">{t('freight.workspace.section')}</span>
          <FreightPrototypeLabel />
          <Link to="/" className="ms-auto text-sm font-medium text-accent-ink underline-offset-4 hover:underline">
            {t('freight.workspace.backHome')}
          </Link>
        </div>
      </header>
      <FreightNav />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {screen === 'import' && (
          <FreightImportScreen
            key={state.resetToken}
            state={state}
            dispatch={dispatch}
            onAnalyze={analyze}
          />
        )}
        {screen === 'dashboard' && (
          <FreightDashboardScreen
            state={state}
            dispatch={dispatch}
            onExploreSample={exploreSample}
          />
        )}
        {screen === 'jobs' && <FreightJobsScreen state={state} dispatch={dispatch} />}
        {screen === 'findings' && <FreightFindingsScreen state={state} dispatch={dispatch} />}
      </main>
    </div>
  );
}
