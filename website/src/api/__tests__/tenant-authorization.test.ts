import { describe, expect, it } from 'vitest';
import type { VerifiedIdentity } from '../auth';
import type { MembershipVerifier } from '../membership';
import { authorizeTenant, hasCapability } from '../tenant-authorization';
import { createStaticTenantRegistry } from '../tenant-registry';

const registry = createStaticTenantRegistry([
  { clerkOrgId: 'org_MiXeD', status: 'active', sellerCode: 'seller-demo', displayName: 'Mixed Case' },
  { clerkOrgId: 'org_disabled', status: 'disabled', sellerCode: 'disabled', displayName: 'Disabled' },
]);
const identity: VerifiedIdentity = { userId: 'user_1', orgId: 'org_MiXeD' };

function verifier(role: string | null | Error): MembershipVerifier {
  return {
    async verifyMembership() {
      if (role instanceof Error) throw role;
      return role as never;
    },
  };
}

describe('authorizeTenant', () => {
  it('verifies membership first and returns tenant-scoped context', async () => {
    const result = await authorizeTenant(identity, { registry, membershipVerifier: verifier('org:admin') });
    expect(result).toEqual({
      ok: true,
      value: {
        userId: 'user_1',
        orgId: 'org_MiXeD',
        tenantId: 'org_MiXeD',
        sellerId: 'SELLER-DEMO',
        orgRole: 'org:admin',
        capabilities: ['read', 'upload_analyze', 'export'],
        displayName: 'Mixed Case',
      },
    });
    if (result.ok) {
      expect(hasCapability(result.value, 'upload_analyze')).toBe(true);
      expect(hasCapability(result.value, 'read')).toBe(true);
    }
  });

  it('denies member upload capability', async () => {
    const result = await authorizeTenant(identity, { registry, membershipVerifier: verifier('org:member') });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(hasCapability(result.value, 'upload_analyze')).toBe(false);
      expect(hasCapability(result.value, 'export')).toBe(true);
    }
  });

  it('maps missing tenant, disabled tenant, unknown role, and verifier failure', async () => {
    await expect(
      authorizeTenant({ ...identity, orgId: 'org_other' }, { registry, membershipVerifier: verifier('org:admin') }),
    ).resolves.toMatchObject({ ok: false, code: 'TENANT_NOT_PROVISIONED' });
    await expect(
      authorizeTenant({ ...identity, orgId: 'org_disabled' }, { registry, membershipVerifier: verifier('org:admin') }),
    ).resolves.toMatchObject({ ok: false, code: 'TENANT_DISABLED' });
    await expect(
      authorizeTenant(identity, { registry, membershipVerifier: verifier('custom') }),
    ).resolves.toMatchObject({ ok: false, code: 'ROLE_FORBIDDEN' });
    await expect(
      authorizeTenant(identity, { registry, membershipVerifier: verifier(new Error('boom')) }),
    ).resolves.toMatchObject({ ok: false, code: 'MEMBERSHIP_VERIFICATION_FAILED' });
  });

  it('checks membership before provisioning so verifier failures cannot probe tenants', async () => {
    await expect(
      authorizeTenant(
        { ...identity, orgId: 'org_other' },
        { registry, membershipVerifier: verifier(new Error('boom')) },
      ),
    ).resolves.toMatchObject({ ok: false, code: 'MEMBERSHIP_VERIFICATION_FAILED' });
  });
});
