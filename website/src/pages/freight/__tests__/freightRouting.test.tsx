import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { FreightPage } from '../FreightPage';

/**
 * Clerk is not configured in tests and is irrelevant to routing, so the
 * components are replaced with inert stand-ins. `<SignedOut>` renders its
 * children so the sign-in screen's markup is still produced.
 */
vi.mock('@clerk/clerk-react', () => ({
  SignedIn: () => null,
  SignedOut: ({ children }: { children?: ReactNode }) => children ?? null,
  SignIn: () => null,
  UserButton: () => null,
  useAuth: () => ({ sessionId: null, orgId: null, orgSlug: null }),
  useOrganizationList: () => ({
    isLoaded: true,
    userMemberships: { data: [], isLoading: false, hasNextPage: false, fetchNext: () => undefined },
    userInvitations: { data: [], isLoading: false, hasNextPage: false, fetchNext: () => undefined },
    setActive: async () => undefined,
  }),
}));

const VALID_FREIGHT_ROUTES = [
  '/app/freight',
  '/app/freight/import',
  '/app/freight/dashboard',
  '/app/freight/jobs',
  '/app/freight/findings',
];

function renderAt(pathname: string) {
  return renderToStaticMarkup(
    <StaticRouter location={pathname}>
      <FreightPage isDark={false} theme="light" setTheme={() => undefined} />
    </StaticRouter>,
  );
}

describe('freight route fallback', () => {
  it('renders the not-found page for an unknown freight route instead of redirecting', () => {
    const markup = renderAt('/app/freight/nonexistent-test');
    expect(markup).toContain('We could not find that page');
    expect(markup).not.toContain('Marginovia freight preview');
  });

  it('renders the not-found page for a nested path under a valid freight route', () => {
    expect(renderAt('/app/freight/jobs/extra')).toContain('We could not find that page');
  });

  it('renders the freight screen, not the not-found page, for every valid freight route', () => {
    for (const route of VALID_FREIGHT_ROUTES) {
      expect(renderAt(route), route).not.toContain('We could not find that page');
      expect(renderAt(route), route).toContain('Marginovia freight preview');
    }
  });
});
