import { describe, expect, it } from 'vitest';
import { validateServerConfig } from '../server-config';

const base = {
  CLERK_SECRET_KEY: 'sk_test',
  CLERK_AUTHORIZED_PARTIES: 'https://app.example.com',
  CLERK_ISSUER: 'https://clerk.example.com',
  PLA_CORS_ORIGINS: 'https://app.example.com',
  PLA_TENANT_REGISTRY_JSON: '{"version":1,"tenants":[]}',
  DATABASE_URL: 'postgres://localhost/test',
};

describe('validateServerConfig', () => {
  it('accepts a valid production config without exposing secrets', () => {
    const config = validateServerConfig(base, true);
    expect(config.production).toBe(true);
    expect(config.repositoryMode).toBe('prisma');
    expect(config.corsOrigins).toEqual(['https://app.example.com']);
    expect(config.tenantRegistryJson).toBe(base.PLA_TENANT_REGISTRY_JSON);
    expect(config).not.toHaveProperty('clerkSecretKey');
    expect(JSON.stringify(config)).not.toContain('sk_test');
  });

  it('rejects dev auth in production and legacy seller-claim modes', () => {
    expect(() => validateServerConfig({ ...base, PLA_DEV_HEADER_AUTH: '1' }, true)).toThrow('disabled in production');
    expect(() => validateServerConfig({ ...base, CLERK_SELLER_CLAIM: 'org_slug' }, false)).toThrow('org_id');
    expect(() => validateServerConfig({ ...base, CLERK_SELLER_CLAIM: 'sub' }, false)).toThrow('org_id');
    expect(() => validateServerConfig({ ...base, CLERK_SELLER_CLAIM: 'org_id' }, false)).not.toThrow();
  });

  it('requires HTTPS origins/issuer and tenant registry in production', () => {
    expect(() => validateServerConfig({ ...base, PLA_CORS_ORIGINS: 'http://app.example.com' }, true)).toThrow('HTTPS');
    expect(() => validateServerConfig({ ...base, CLERK_AUTHORIZED_PARTIES: 'http://app.example.com' }, true)).toThrow('HTTPS');
    expect(() => validateServerConfig({ ...base, CLERK_ISSUER: undefined }, true)).toThrow('CLERK_ISSUER');
    expect(() => validateServerConfig({ ...base, PLA_TENANT_REGISTRY_JSON: undefined }, true)).toThrow('registry');
  });

  it('requires dev principal config and forbids dual registry sources', () => {
    expect(() =>
      validateServerConfig({
        ...base,
        PLA_DEV_HEADER_AUTH: '1',
        PLA_DEV_PRINCIPAL_ORG_ID: 'org_1',
        PLA_DEV_PRINCIPAL_USER_ID: 'user_1',
      }, false),
    ).not.toThrow();
    expect(() => validateServerConfig({ ...base, PLA_DEV_HEADER_AUTH: '1' }, false)).toThrow('PLA_DEV_PRINCIPAL');
    expect(() => validateServerConfig({ ...base, PLA_TENANT_REGISTRY_PATH: '/tmp/registry.json' }, false)).toThrow('not both');
  });

  it('requires Clerk config outside dev mode and PostgreSQL in production', () => {
    expect(() => validateServerConfig({ ...base, CLERK_SECRET_KEY: undefined }, false)).toThrow('CLERK_SECRET_KEY');
    expect(() => validateServerConfig({ ...base, DATABASE_URL: undefined }, true)).toThrow('PostgreSQL');
  });
});
