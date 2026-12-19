import { createClerkClient } from '@clerk/backend';
import type { Capability, OrgRole } from './auth';

export const ROLE_CAPABILITIES: Record<OrgRole, Capability[]> = {
  'org:admin': ['read', 'upload_analyze', 'export'],
  'org:member': ['read', 'export'],
};

export interface MembershipVerifier {
  verifyMembership(orgId: string, userId: string): Promise<OrgRole | null>;
}

export interface ClerkMembershipVerifierOptions {
  secretKey: string;
  timeoutMs?: number;
  client?: {
    organizations: {
      getOrganizationMembershipList: (params: {
        organizationId: string;
        userId: string[];
      }) => Promise<{ data: Array<{ role?: unknown; publicUserData?: { userId?: unknown } | null }> }>;
    };
  };
}

function isAllowedRole(value: unknown): value is OrgRole {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ROLE_CAPABILITIES, value);
}

export function capabilitiesForRole(role: OrgRole): Capability[] {
  return isAllowedRole(role) ? [...ROLE_CAPABILITIES[role]] : [];
}

export function createClerkMembershipVerifier(
  options: ClerkMembershipVerifierOptions,
): MembershipVerifier {
  if (!options.secretKey.trim()) {
    throw new Error('CLERK_SECRET_KEY is required for membership verification');
  }
  const client =
    options.client ??
    createClerkClient({ secretKey: options.secretKey });
  const timeoutMs = options.timeoutMs ?? 5000;

  return {
    async verifyMembership(orgId: string, userId: string): Promise<OrgRole | null> {
      const timeout = new Promise<never>((_, reject) => {
        const timer = setTimeout(() => reject(new Error('Membership verification timed out')), timeoutMs);
        (timer as unknown as { unref?: () => void }).unref?.();
      });

      const response = await Promise.race([
        client.organizations.getOrganizationMembershipList({
          organizationId: orgId,
          userId: [userId],
        }),
        timeout,
      ]);

      const membership = response.data.find((entry) => {
        const memberUserId = entry.publicUserData?.userId;
        return typeof memberUserId === 'string' ? memberUserId === userId : true;
      });
      if (!membership) return null;

      const role = membership.role;
      if (!isAllowedRole(role)) return null;
      return role;
    },
  };
}
