import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { SignedIn, SignedOut, SignIn, useAuth } from '@clerk/clerk-react';
import { ShieldCheck } from 'lucide-react';
import { Footer } from '../../components/Footer';
import { Navbar } from '../../components/Navbar';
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
  if (!FREIGHT_PATHS.has(pathname)) return <Navigate to="/app/freight" replace />;

  if (!clerkKey) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
        <div className="card p-6 sm:p-8">
          <p className="text-sm font-semibold text-accent-ink">Freight forwarding preview</p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Sign-in setup required
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            This protected preview needs sign-in to be configured. Return to the home page or contact support.
          </p>
          <a
            href="/"
            className="mt-6 inline-flex items-center text-sm font-semibold text-accent-ink underline-offset-4 hover:underline"
          >
            Return to the home page
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <SignedOut>
        <Navbar theme={theme} onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))} />
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:py-16">
          <section className="space-y-6">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted shadow-soft">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Protected preview
              </p>
              <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                Sign in to open the freight forwarding preview.
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                The sample data stays in your browser. You can review jobs, check review items and download CSV
                results.
              </p>
            </div>
          </section>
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
        <FreightSessionGate isDark={isDark} />
      </SignedIn>
    </main>
  );
}

function FreightSessionGate({ isDark }: { isDark: boolean }) {
  const { sessionId, orgId, orgSlug } = useAuth();
  return <FreightWorkspace key={JSON.stringify([sessionId, orgId, orgSlug])} isDark={isDark} />;
}
