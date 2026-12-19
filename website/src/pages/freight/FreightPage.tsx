import React from 'react';
import { useLocation } from 'react-router-dom';
import { SignedIn, SignedOut, SignIn } from '@clerk/clerk-react';
import { OrganizationGate } from '../../components/auth/OrganizationGate';
import { SignInBrandPanel } from '../../components/auth/SignInBrandPanel';
import { Footer } from '../../components/Footer';
import { Navbar } from '../../components/Navbar';
import { NotFoundPage } from '../NotFoundPage';
import { FreightWorkspace } from './FreightWorkspace';

const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const FREIGHT_PATHS = new Set([
  '/app/freight',
  '/app/freight/import',
  '/app/freight/dashboard',
  '/app/freight/jobs',
  '/app/freight/findings',
]);

export function FreightPage({
  isDark,
  theme,
  setTheme,
}: {
  isDark: boolean;
  theme: 'light' | 'dark';
  setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>;
}) {
  const { pathname } = useLocation();
  if (!FREIGHT_PATHS.has(pathname)) return <NotFoundPage />;

  if (!clerkKey) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
        <div className="card p-6 sm:p-8">
          <SignInBrandPanel
            eyebrow="Marginovia freight preview"
            heading="Sign-in setup needed"
            description="This protected preview needs sign-in to be configured. Return to the home page if you are just exploring."
          >
            <details className="mt-5 border-t border-line pt-4">
              <summary className="cursor-pointer text-sm font-semibold text-ink">Technical setup details</summary>
              <p className="mt-2 text-sm text-muted">
                Contact the demo owner if sign-in needs to be configured for this preview.
              </p>
            </details>
            <a
              href="/"
              className="mt-6 inline-flex items-center text-sm font-semibold text-accent-ink underline-offset-4 hover:underline"
            >
              Return to the home page
            </a>
          </SignInBrandPanel>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <SignedOut>
        <Navbar theme={theme} onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))} />
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,0.9fr)] lg:items-start lg:gap-12 lg:py-16">
          <SignInBrandPanel
            eyebrow="Marginovia freight preview"
            heading="Sign in to try the freight preview"
            description="Use sample freight jobs to explore profit differences and review items. Your files stay in this browser."
          />
          <section aria-label="Sign in" className="card flex justify-center p-4 sm:p-6 lg:sticky lg:top-24">
            <SignIn
              routing="hash"
              signUpUrl="/app/freight#/sign-up"
              forceRedirectUrl="/app/freight"
              signUpForceRedirectUrl="/app/freight"
            />
          </section>
        </div>
        <Footer />
      </SignedOut>
      <SignedIn>
        <OrganizationGate
          eyebrow="Marginovia freight preview"
          heading="Choose your workspace"
          description="Select an organization you belong to. If you do not see it, ask an administrator to add you."
        >
          {({ sessionId, orgId }) => (
            <FreightWorkspace key={JSON.stringify([sessionId, orgId])} isDark={isDark} />
          )}
        </OrganizationGate>
      </SignedIn>
    </main>
  );
}
