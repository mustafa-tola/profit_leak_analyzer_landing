import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createStaticTenantRegistry,
  loadTenantRegistry,
  lookupTenant,
  validateTenantRegistry,
} from '../tenant-registry';

const validTenant = {
  clerkOrgId: 'org_MiXeD123',
  status: 'active',
  sellerCode: ' seller-demo ',
  displayName: 'Demo Seller',
};

describe('tenant registry', () => {
  it('normalizes only sellerCode and preserves exact org id', () => {
    const registry = validateTenantRegistry({ version: 1, tenants: [validTenant] });
    const tenant = lookupTenant(registry, 'org_MiXeD123');
    expect(tenant).toMatchObject({ clerkOrgId: 'org_MiXeD123', sellerCode: 'SELLER-DEMO' });
    expect(lookupTenant(registry, 'org_mixed123')).toBeNull();
    expect(lookupTenant(registry, 'seller-demo')).toBeNull();
  });

  it('rejects unknown fields, invalid status, empty values, and duplicates', () => {
    expect(() => validateTenantRegistry({ version: 2, tenants: [] })).toThrow();
    expect(() => validateTenantRegistry({ version: 1, tenants: [{ ...validTenant, extra: true }] })).toThrow();
    expect(() => validateTenantRegistry({ version: 1, tenants: [{ ...validTenant, status: 'pending' }] })).toThrow();
    expect(() => validateTenantRegistry({ version: 1, tenants: [{ ...validTenant, clerkOrgId: '' }] })).toThrow();
    expect(() => validateTenantRegistry({ version: 1, tenants: [{ ...validTenant, sellerCode: '' }] })).toThrow();
    expect(() => validateTenantRegistry({ version: 1, tenants: [{ ...validTenant, metadata: { a: 1 } }] })).toThrow();
    expect(() => validateTenantRegistry({ version: 1, tenants: [validTenant, { ...validTenant, sellerCode: 'OTHER' }] })).toThrow();
  });

  it('accepts string metadata and static records', () => {
    const registry = createStaticTenantRegistry([
      { ...validTenant, status: 'active', metadata: { region: 'PK' } },
    ]);
    expect(registry.byOrgId.get('org_MiXeD123')?.metadata).toEqual({ region: 'PK' });
  });

  it('loads strict JSON from a server path and rejects both sources', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pla-registry-'));
    const path = join(dir, 'registry.json');
    writeFileSync(path, JSON.stringify({ version: 1, tenants: [validTenant] }), 'utf8');
    try {
      expect(loadTenantRegistry({ path }).tenants).toHaveLength(1);
      expect(() => loadTenantRegistry({ path, json: '{"version":1,"tenants":[]}' })).toThrow('not both');
      expect(() => loadTenantRegistry({})).toThrow('required');
      expect(() => loadTenantRegistry({ json: '{' })).toThrow('invalid');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
