export type OrgRole = 'org:admin' | 'org:member';
export type Capability = 'read' | 'upload_analyze' | 'export';

export interface VerifiedIdentity {
  userId: string;
  orgId: string;
}

export interface AuthorizedContext extends VerifiedIdentity {
  tenantId: string;
  sellerId: string;
  orgRole: OrgRole;
  capabilities: Capability[];
  displayName?: string;
}

export type AuthFailureCode =
  | 'AUTH_REQUIRED'
  | 'AUTH_INVALID'
  | 'ORG_REQUIRED'
  | 'ORG_ID_CONFLICT'
  | 'MEMBERSHIP_VERIFICATION_FAILED'
  | 'TENANT_NOT_PROVISIONED'
  | 'TENANT_DISABLED'
  | 'ROLE_FORBIDDEN'
  | 'TENANT_CONFIG_INVALID';

export type AuthResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: AuthFailureCode; message: string };

export type Authenticator = (request: Request) => Promise<AuthResult<VerifiedIdentity>>;

/**
 * Deprecated compatibility alias. It ignores request identity and only uses
 * explicit server-configured principal values. Never enable in production.
 */
export interface DevPrincipalOptions {
  orgId: string;
  userId: string;
  enabled: boolean;
  production: boolean;
}

export function createDevPrincipalAuthenticator(
  options: DevPrincipalOptions,
): Authenticator {
  return async () => {
    if (options.production || !options.enabled) {
      return { ok: false, code: 'AUTH_INVALID', message: 'Development auth is not enabled' };
    }
    const orgId = options.orgId.trim();
    const userId = options.userId.trim();
    if (!orgId || !userId) {
      return {
        ok: false,
        code: 'TENANT_CONFIG_INVALID',
        message: 'Development principal configuration is incomplete',
      };
    }
    return { ok: true, value: { orgId, userId } };
  };
}

/** @deprecated Use createDevPrincipalAuthenticator. Ignores request headers. */
export function createDevHeaderAuthenticator(
  enabled: boolean,
  options?: { orgId?: string; userId?: string; production?: boolean },
): Authenticator {
  return createDevPrincipalAuthenticator({
    enabled,
    production: options?.production ?? false,
    orgId: options?.orgId ?? '',
    userId: options?.userId ?? '',
  });
}
