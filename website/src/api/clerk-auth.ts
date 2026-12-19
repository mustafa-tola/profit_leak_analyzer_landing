import { verifyToken as clerkVerifyToken } from '@clerk/backend';
import type { Authenticator, VerifiedIdentity } from './auth';

export interface ClerkTokenVerifierOptions {
  secretKey: string;
  authorizedParties?: string[];
  issuer?: string | string[] | null;
  audience?: string | string[] | null;
}

export type ClerkTokenVerifier = (
  token: string,
  options: ClerkTokenVerifierOptions,
) => Promise<Record<string, unknown>>;

export interface ClerkAuthenticatorOptions {
  secretKey: string;
  authorizedParties?: string[];
  issuer?: string | string[] | null;
  audience?: string | string[] | null;
  /** Injectable for tests; defaults to Clerk's verifyToken(). */
  verifyToken?: ClerkTokenVerifier;
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}

function compactOrgId(claims: Record<string, unknown>): string | null {
  const org = claims.o;
  if (org === null || typeof org !== 'object' || Array.isArray(org)) return null;
  return nonEmptyString((org as Record<string, unknown>).id);
}

function exactOrgId(claims: Record<string, unknown>): { orgId?: string; conflict?: boolean } {
  const topLevel = nonEmptyString(claims.org_id);
  const compact = compactOrgId(claims);
  if (topLevel && compact && topLevel !== compact) {
    return { conflict: true };
  }
  const orgId = topLevel ?? compact ?? undefined;
  return { orgId };
}

/**
 * Authenticates `Authorization: Bearer <Clerk session token>` requests.
 * Identity comes only from verified token claims. It never reads tenant/seller
 * identity from headers, body, query params, or URL.
 */
export function createClerkAuthenticator(options: ClerkAuthenticatorOptions): Authenticator {
  if (!options.secretKey.trim()) {
    throw new Error('CLERK_SECRET_KEY is required for Clerk authentication');
  }

  const verify: ClerkTokenVerifier =
    options.verifyToken ??
    (async (token, verifyOptions) =>
      (await clerkVerifyToken(token, verifyOptions as never)) as unknown as Record<string, unknown>);

  return async (request) => {
    const authorization = request.headers.get('authorization');
    if (!authorization) {
      return { ok: false, code: 'AUTH_REQUIRED', message: 'Authentication is required' };
    }

    const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
    if (!match) {
      return { ok: false, code: 'AUTH_INVALID', message: 'Authentication token is invalid' };
    }

    let claims: Record<string, unknown>;
    try {
      claims = await verify(match[1], {
        secretKey: options.secretKey,
        authorizedParties: options.authorizedParties,
        issuer: options.issuer,
        audience: options.audience,
      });
    } catch {
      return { ok: false, code: 'AUTH_INVALID', message: 'Authentication token is invalid' };
    }

    const userId = nonEmptyString(claims.sub)?.trim() ?? null;
    if (!userId) {
      return { ok: false, code: 'AUTH_INVALID', message: 'Authentication token is missing a user id' };
    }

    const org = exactOrgId(claims);
    if (org.conflict) {
      return {
        ok: false,
        code: 'ORG_ID_CONFLICT',
        message: 'Organization identity claims conflict',
      };
    }
    if (!org.orgId) {
      return {
        ok: false,
        code: 'ORG_REQUIRED',
        message: 'An active organization is required',
      };
    }

    const identity: VerifiedIdentity = {
      userId,
      orgId: org.orgId,
    };
    return { ok: true, value: identity };
  };
}
