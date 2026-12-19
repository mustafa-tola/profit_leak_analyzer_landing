import { describe, expect, it } from 'vitest';
import { createClerkAuthenticator, type ClerkTokenVerifier } from '../clerk-auth';

function request(authorization?: string): Request {
  const headers = new Headers();
  if (authorization) headers.set('authorization', authorization);
  return new Request('http://localhost/api/analyses', { headers });
}

describe('createClerkAuthenticator', () => {
  it('uses exact org_id claim as tenant identity', async () => {
    const seen: Array<{ token: string; options: unknown }> = [];
    const verifyToken: ClerkTokenVerifier = async (token, options) => {
      seen.push({ token, options });
      return { sub: 'user_123', org_id: 'org_AbC123' };
    };
    const authenticate = createClerkAuthenticator({
      secretKey: 'sk_test',
      authorizedParties: ['http://localhost:5173'],
      issuer: 'https://clerk.example',
      verifyToken,
    });

    await expect(authenticate(request('Bearer session-token'))).resolves.toEqual({
      ok: true,
      value: { userId: 'user_123', orgId: 'org_AbC123' },
    });
    expect(seen).toEqual([
      {
        token: 'session-token',
        options: {
          secretKey: 'sk_test',
          authorizedParties: ['http://localhost:5173'],
          issuer: 'https://clerk.example',
          audience: undefined,
        },
      },
    ]);
  });

  it('passes the configured issuer and authorized parties to a rejecting verifier', async () => {
    // Mocked verifier wiring only: this is not a genuine Clerk staging test.
    const issuer = 'https://issuer.intended.example';
    const authorizedParties = ['https://app.intended.example'];
    const seen: Array<{ token: string; options: unknown }> = [];
    const verifyToken: ClerkTokenVerifier = async (token, options) => {
      seen.push({ token, options });
      if (token === 'wrong-instance-token') {
        throw new Error('token belongs to a different Clerk instance');
      }
      return { sub: 'user_123', org_id: 'org_AbC123' };
    };
    const authenticate = createClerkAuthenticator({
      secretKey: 'sk_test',
      issuer,
      authorizedParties,
      verifyToken,
    });

    await expect(authenticate(request('Bearer wrong-instance-token'))).resolves.toMatchObject({
      ok: false,
      code: 'AUTH_INVALID',
    });
    expect(seen).toEqual([
      {
        token: 'wrong-instance-token',
        options: {
          secretKey: 'sk_test',
          authorizedParties,
          issuer,
          audience: undefined,
        },
      },
    ]);
  });

  it('supports compact o.id claim without normalizing case', async () => {
    const verifyToken: ClerkTokenVerifier = async () => ({
      sub: 'user_123',
      o: { id: 'org_MixedCase', slg: 'seller-demo' },
    });
    const authenticate = createClerkAuthenticator({ secretKey: 'sk_test', verifyToken });

    await expect(authenticate(request('Bearer session-token'))).resolves.toEqual({
      ok: true,
      value: { userId: 'user_123', orgId: 'org_MixedCase' },
    });
  });

  it('rejects conflicting org claims', async () => {
    const authenticate = createClerkAuthenticator({
      secretKey: 'sk_test',
      verifyToken: async () => ({ sub: 'user_123', org_id: 'org_a', o: { id: 'org_b' } }),
    });
    await expect(authenticate(request('Bearer token'))).resolves.toMatchObject({
      ok: false,
      code: 'ORG_ID_CONFLICT',
    });
  });

  it('rejects missing org claim and does not use org_slug/sub as tenant', async () => {
    const authenticate = createClerkAuthenticator({
      secretKey: 'sk_test',
      verifyToken: async (token) => {
        if (token === 'slug') return { sub: 'user_123', org_slug: 'seller-demo', o: { slg: 'seller-demo' } };
        if (token === 'sub-only') return { sub: 'user_123' };
        return { sub: 'user_123' };
      },
    });

    await expect(authenticate(request('Bearer slug'))).resolves.toMatchObject({ ok: false, code: 'ORG_REQUIRED' });
    await expect(authenticate(request('Bearer sub-only'))).resolves.toMatchObject({ ok: false, code: 'ORG_REQUIRED' });
  });

  it('rejects missing, malformed, and unverifiable tokens', async () => {
    const verifyToken: ClerkTokenVerifier = async () => {
      throw new Error('invalid token');
    };
    const authenticate = createClerkAuthenticator({ secretKey: 'sk_test', verifyToken });

    await expect(authenticate(request())).resolves.toMatchObject({ ok: false, code: 'AUTH_REQUIRED' });
    await expect(authenticate(request('Basic abc'))).resolves.toMatchObject({ ok: false, code: 'AUTH_INVALID' });
    await expect(authenticate(request('Bearer bad-token'))).resolves.toMatchObject({ ok: false, code: 'AUTH_INVALID' });
  });

  it('rejects token missing user id', async () => {
    const authenticate = createClerkAuthenticator({
      secretKey: 'sk_test',
      verifyToken: async () => ({ org_id: 'org_1' }),
    });
    await expect(authenticate(request('Bearer token'))).resolves.toMatchObject({ ok: false, code: 'AUTH_INVALID' });
  });

  it('requires a secret key', () => {
    expect(() => createClerkAuthenticator({ secretKey: ' ' })).toThrow('CLERK_SECRET_KEY is required');
  });
});
