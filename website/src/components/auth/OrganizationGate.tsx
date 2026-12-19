import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth, useOrganizationList } from '@clerk/clerk-react';
import { AlertCircle, Check, RefreshCw } from 'lucide-react';
import { apiErrorMessage, getWorkspaceAccess, type WorkspaceAccess } from '../../lib/api';
import { Button } from '../ui/Button';
import { SignInBrandPanel } from './SignInBrandPanel';

export interface OrganizationGateContext {
  access: WorkspaceAccess;
  organizationName: string;
  sessionId: string | null;
  orgId: string;
}

interface OrganizationGateProps {
  eyebrow: string;
  heading: string;
  description: string;
  children: (context: OrganizationGateContext) => ReactNode;
}

type GateStatus = 'loading' | 'choosing' | 'checking' | 'ready' | 'denied';

const ALLOWED_ROLES = new Set(['org:admin', 'org:member']);

/**
 * Shared signed-in gate for both workspaces. It never creates organizations;
 * users can only choose a membership they already have or accept an invitation
 * sent by an administrator. The server remains authoritative for access.
 */
export function OrganizationGate({
  eyebrow,
  heading,
  description,
  children,
}: OrganizationGateProps) {
  const { sessionId, orgId, getToken, signOut } = useAuth();
  const { isLoaded, userMemberships, userInvitations, setActive } = useOrganizationList({
    userMemberships: { infinite: true },
    userInvitations: true,
  });
  const [status, setStatus] = useState<GateStatus>('loading');
  const [access, setAccess] = useState<WorkspaceAccess | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const generationRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  const checkAccess = useCallback(
    async (targetOrgId: string | null | undefined = orgId) => {
      if (!targetOrgId) {
        generationRef.current += 1;
        controllerRef.current?.abort();
        setAccess(null);
        setStatus('choosing');
        return;
      }

      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      const generation = ++generationRef.current;
      setStatus('checking');
      setMessage(null);

      try {
        const token = await getToken({ skipCache: true });
        if (!token) {
          throw Object.assign(new Error('Your session has expired. Please sign in again.'), {
            status: 401,
            code: 'AUTH_REQUIRED',
          });
        }
        const result = await getWorkspaceAccess(token, controller.signal);
        if (generation !== generationRef.current || controller.signal.aborted) return;
        setAccess(result);
        setStatus('ready');
      } catch (error) {
        if (controller.signal.aborted || generation !== generationRef.current) return;
        setAccess(null);
        setMessage(apiErrorMessage(error));
        setStatus('denied');
      }
    },
    [getToken, orgId],
  );

  useEffect(() => {
    if (!isLoaded) return;
    void checkAccess(orgId);
    return () => {
      generationRef.current += 1;
      controllerRef.current?.abort();
    };
  }, [checkAccess, isLoaded, sessionId, orgId]);

  const selectOrganization = async (organizationId: string) => {
    setBusy(true);
    setMessage(null);
    generationRef.current += 1;
    controllerRef.current?.abort();
    setAccess(null);
    setStatus('checking');
    try {
      if (typeof setActive === 'function') {
        await setActive({ organization: organizationId });
      }
      // Fallback: run a fresh access check directly in case the auth-change
      // effect is delayed. The effect also runs when orgId/session changes.
      await checkAccess(organizationId);
    } catch {
      generationRef.current += 1;
      controllerRef.current?.abort();
      setAccess(null);
      setMessage("We couldn't switch organizations. Please try again.");
      setStatus('denied');
    } finally {
      setBusy(false);
    }
  };

  const acceptInvitation = async (invitation: {
    id: string;
    publicOrganizationData: { id: string; name: string };
    accept: () => Promise<unknown>;
  }) => {
    setBusy(true);
    setMessage(null);
    try {
      await invitation.accept();
      await selectOrganization(invitation.publicOrganizationData.id);
    } catch {
      generationRef.current += 1;
      controllerRef.current?.abort();
      setAccess(null);
      setMessage("We couldn't add you to that organization. Ask an administrator to invite you again.");
      setStatus('denied');
    } finally {
      setBusy(false);
    }
  };

  const activeMembership = (userMemberships.data ?? []).find(
    (membership) => membership.organization.id === orgId,
  );
  const organizationName = activeMembership?.organization.name;

  if (!isLoaded || status === 'loading' || status === 'checking') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-5 sm:px-6" aria-busy="true">
        <p className="text-sm text-muted" role="status">Checking workspace access�</p>
      </div>
    );
  }

  const memberships = (userMemberships.data ?? []).filter((membership) =>
    ALLOWED_ROLES.has(membership.role),
  );
  const invitations = (userInvitations.data ?? []).filter(
    (invitation) => invitation.status === 'pending',
  );

  if (status === 'ready' && access && orgId) {
    return (
      <>
        {children({
          access,
          organizationName: organizationName ?? 'Your organization',
          sessionId,
          orgId,
        })}
      </>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
      <div className="card p-6 sm:p-8">
        <SignInBrandPanel eyebrow={eyebrow} heading={heading} description={description}>
          {message && (
            <div
              className="mt-5 flex items-start gap-2 rounded-[14px] border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}

          {memberships.length > 0 && (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-semibold text-ink">Your organizations</h2>
              <p className="mt-1 text-sm text-muted">
                {orgId
                  ? 'Choose another organization to switch workspaces.'
                  : 'Choose an organization to open its workspace.'}
              </p>
              <ul className="mt-4 space-y-2">
                {memberships.map((membership) => {
                  const selected = membership.organization.id === orgId;
                  return (
                    <li key={membership.id}>
                      <button
                        type="button"
                        disabled={busy || selected}
                        onClick={() => void selectOrganization(membership.organization.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-line bg-surface px-4 py-3 text-left text-sm font-medium text-ink transition hover:bg-subtle disabled:cursor-default disabled:bg-accent-soft"
                        aria-current={selected ? 'true' : undefined}
                      >
                        <span className="min-w-0 truncate">{membership.organization.name}</span>
                        {selected && <Check className="h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {userMemberships.hasNextPage && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-3"
                  disabled={userMemberships.isLoading || busy}
                  onClick={() => void userMemberships.fetchNext?.()}
                  leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                >
                  Show more organizations
                </Button>
              )}
            </div>
          )}

          {invitations.length > 0 && (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-semibold text-ink">Pending invitations</h2>
              <ul className="mt-4 space-y-2">
                {invitations.map((invitation) => (
                  <li
                    key={invitation.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-surface px-4 py-3 text-sm"
                  >
                    <span className="min-w-0 text-ink">{invitation.publicOrganizationData.name}</span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => void acceptInvitation(invitation)}
                    >
                      Accept invitation
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {memberships.length === 0 && invitations.length === 0 && (
            <p className="mt-5 border-t border-line pt-5 text-sm text-muted">
              You are not part of an organization yet. Ask an administrator to add you; organizations
              cannot be created here.
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
            {message && (
              <Button variant="secondary" size="sm" onClick={() => void checkAccess(orgId)}>
                Try again
              </Button>
            )}
          </div>
        </SignInBrandPanel>
      </div>
    </div>
  );
}