import { describe, expect, it } from 'vitest';
import {
  ROLE_CAPABILITIES,
  capabilitiesForRole,
  createClerkMembershipVerifier,
} from '../membership';

function fakeClient(role: unknown, userId = 'user_1') {
  const calls: Array<{ organizationId: string; userId: string[] }> = [];
  return {
    calls,
    client: {
      organizations: {
        getOrganizationMembershipList: async (params: { organizationId: string; userId: string[] }) => {
          calls.push(params);
          return { data: [{ role, publicUserData: { userId } }] };
        },
      },
    },
  };
}

describe('membership verifier', () => {
  it('allows only exact org:admin/org:member roles for exact user/org', async () => {
    for (const role of ['org:admin', 'org:member'] as const) {
      const { client, calls } = fakeClient(role);
      const verifier = createClerkMembershipVerifier({ secretKey: 'sk_test', client });
      await expect(verifier.verifyMembership('org_MixedCase', 'user_1')).resolves.toBe(role);
      expect(calls).toEqual([{ organizationId: 'org_MixedCase', userId: ['user_1'] }]);
    }
  });

  it('denies malformed, custom, missing, and wrong-user memberships', async () => {
    const unknown = createClerkMembershipVerifier({ secretKey: 'sk_test', client: fakeClient('admin').client });
    await expect(unknown.verifyMembership('org_1', 'user_1')).resolves.toBeNull();

    const missing = createClerkMembershipVerifier({
      secretKey: 'sk_test',
      client: { organizations: { getOrganizationMembershipList: async () => ({ data: [] }) } },
    });
    await expect(missing.verifyMembership('org_1', 'user_1')).resolves.toBeNull();

    const wrongUser = createClerkMembershipVerifier({ secretKey: 'sk_test', client: fakeClient('org:admin', 'user_2').client });
    await expect(wrongUser.verifyMembership('org_1', 'user_1')).resolves.toBeNull();
  });

  it('throws on Clerk transport failures and timeouts', async () => {
    const failing = createClerkMembershipVerifier({
      secretKey: 'sk_test',
      client: { organizations: { getOrganizationMembershipList: async () => { throw new Error('network'); } } },
    });
    await expect(failing.verifyMembership('org_1', 'user_1')).rejects.toThrow('network');

    const slow = createClerkMembershipVerifier({
      secretKey: 'sk_test',
      timeoutMs: 1,
      client: {
        organizations: {
          getOrganizationMembershipList: async () =>
            new Promise((resolve) => setTimeout(() => resolve({ data: [] }), 5)),
        },
      },
    });
    await expect(slow.verifyMembership('org_1', 'user_1')).rejects.toThrow('timed out');
  });

  it('uses allowlisted capabilities only', () => {
    expect(ROLE_CAPABILITIES['org:admin']).toEqual(['read', 'upload_analyze', 'export']);
    expect(ROLE_CAPABILITIES['org:member']).toEqual(['read', 'export']);
    expect(capabilitiesForRole('org:member')).toEqual(['read', 'export']);
    expect(capabilitiesForRole('org:member')).not.toBe(ROLE_CAPABILITIES['org:member']);
  });
});
