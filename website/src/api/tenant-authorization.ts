import type { AuthResult, AuthorizedContext, Capability, VerifiedIdentity } from './auth';
import { capabilitiesForRole, type MembershipVerifier } from './membership';
import { lookupTenant, type TenantRegistry } from './tenant-registry';

export interface TenantAuthorizerDeps {
  registry: TenantRegistry;
  membershipVerifier: MembershipVerifier;
}

export async function authorizeTenant(
  identity: VerifiedIdentity,
  deps: TenantAuthorizerDeps,
): Promise<AuthResult<AuthorizedContext>> {
  let role;
  try {
    role = await deps.membershipVerifier.verifyMembership(identity.orgId, identity.userId);
  } catch {
    return {
      ok: false,
      code: 'MEMBERSHIP_VERIFICATION_FAILED',
      message: 'Organization membership could not be verified',
    };
  }

  if (!role) {
    return {
      ok: false,
      code: 'ROLE_FORBIDDEN',
      message: 'You do not have access to this organization',
    };
  }

  const tenant = lookupTenant(deps.registry, identity.orgId);
  if (!tenant) {
    return {
      ok: false,
      code: 'TENANT_NOT_PROVISIONED',
      message: 'This organization is not enabled for Profit Leak Analyzer',
    };
  }
  if (tenant.status === 'disabled') {
    return {
      ok: false,
      code: 'TENANT_DISABLED',
      message: 'This organization is disabled',
    };
  }

  const capabilities = capabilitiesForRole(role);
  if (capabilities.length === 0) {
    return {
      ok: false,
      code: 'ROLE_FORBIDDEN',
      message: 'You do not have access to this organization',
    };
  }

  return {
    ok: true,
    value: {
      ...identity,
      tenantId: identity.orgId,
      sellerId: tenant.sellerCode,
      orgRole: role,
      capabilities,
      displayName: tenant.displayName,
    },
  };
}

export function hasCapability(context: AuthorizedContext, capability: Capability): boolean {
  return context.capabilities.includes(capability);
}
