import { lazy, Suspense, useLayoutEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DocumentMetadata } from './components/DocumentMetadata';
import { ScrollManager } from './components/ScrollManager';
import { LocaleProvider } from './i18n/LocaleProvider';
import { localeFromPathname } from './i18n/routing';
import { DEFAULT_LOCALE, type LocaleCode } from './i18n/locales';
import { useTranslation } from './i18n/useTranslation';
import { Home } from './pages/Home';
import { DemoPage } from './pages/DemoPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { TermsOfService } from './pages/TermsOfService';
import { NotFoundPage } from './pages/NotFoundPage';

// The public pages above are imported eagerly so the build-time prerenderer
// can render their real content. Authenticated workspaces and Clerk stay lazy:
// they must never be part of a prerendered document or a marketing load.
const AppPage = lazy(() =>
  import('./pages/AppPage').then((module) => ({
    default: module.AppPage,
  }))
);
const FreightPage = lazy(() =>
  import('./pages/freight/FreightPage').then((module) => ({
    default: module.FreightPage,
  }))
);
const ClerkProvider = lazy(() =>
  import('@clerk/clerk-react').then((module) => ({
    default: module.ClerkProvider,
  }))
);

interface AppProps {
  initialTheme?: 'light' | 'dark';
}

export interface AppShellProps {
  theme: 'light' | 'dark';
  setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>;
  isDark: boolean;
  initialLocale?: LocaleCode;
}

export function App({ initialTheme = 'light' }: AppProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme);

  useLayoutEffect(() => {
    // Keep the first client render identical to the light prerendered markup.
    // The head script applies the saved palette before stylesheets load.
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : initialTheme);
  }, [initialTheme]);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const locale = localeFromPathname(window.location.pathname);
  const isDark = theme === 'dark';

  return (
    <BrowserRouter basename={locale === 'en' ? '/' : '/' + locale}>
      <MotionConfig reducedMotion="user">
        <ScrollManager />
        <DocumentMetadata locale={locale} />
        <AppShell initialLocale={locale} theme={theme} setTheme={setTheme} isDark={isDark} />
      </MotionConfig>
    </BrowserRouter>
  );
}

/**
 * Shared page shell for both the browser and the build-time prerenderer.
 * Keeping one implementation guarantees the prerendered markup and the
 * hydrated markup are identical.
 */
export function AppShell({ initialLocale = DEFAULT_LOCALE, ...props }: AppShellProps) {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <AppShellContent {...props} />
    </LocaleProvider>
  );
}

/**
 * Inner shell without the locale provider, so a test-only RTL harness can
 * mount the real page tree inside `<LocaleContext.Provider value={testValue}>`
 * without a hydration mismatch.
 */
export function AppShellContent({ theme, setTheme, isDark }: AppShellProps) {
  const location = useLocation();
  const isAppRoute = location.pathname.startsWith('/app');
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  // Public routes are eager. Only workspace routes need a lazy fallback.
  const routes = (
    <Routes>
      <Route path="/" element={<Home theme={theme} />} />
      <Route path="/demo" element={<DemoPage isDark={isDark} />} />
      <Route path="/industries" element={<IndustriesPage />} />
      <Route path="/app/freight" element={<FreightPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/app/freight/import" element={<FreightPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/app/freight/dashboard" element={<FreightPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/app/freight/jobs" element={<FreightPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/app/freight/findings" element={<FreightPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/app/freight/*" element={<FreightPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/app/*" element={<AppPage isDark={isDark} theme={theme} setTheme={setTheme} />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );

  const page = isAppRoute ? <Suspense fallback={<PageFallback />}>{routes}</Suspense> : routes;
  const content = isAppRoute && publishableKey ? (
    <Suspense fallback={<PageFallback />}>
      <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
        {page}
      </ClerkProvider>
    </Suspense>
  ) : page;

  return (
    <div className="min-h-screen w-full bg-canvas font-sans text-ink antialiased">
      {!isAppRoute && <Navbar theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />}
      {content}
      {!isAppRoute && (
        <Footer />
      )}
    </div>
  );
}

function PageFallback() {
  const t = useTranslation();
  return <main aria-busy="true" aria-label={t('accessibility.loadingPage')} className="min-h-[60vh]" />;
}
