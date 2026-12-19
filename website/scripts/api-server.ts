/**
 * Node HTTP adapter for the PLA API.
 *
 * Development (explicitly configured local principal):
 *   $env:PLA_DEV_HEADER_AUTH = "1"
 *   $env:PLA_DEV_PRINCIPAL_ORG_ID = "org_local_dev"
 *   $env:PLA_DEV_PRINCIPAL_USER_ID = "user_local_dev"
 *   $env:PLA_TENANT_REGISTRY_JSON = '{"version":1,"tenants":[{"clerkOrgId":"org_local_dev","status":"active","sellerCode":"SELLER-DEMO","displayName":"Local Dev"}]}'
 *   npm.cmd run api:dev
 */

import { createServer, type IncomingMessage } from 'node:http';
import { Readable } from 'node:stream';
import {
  AnalysisService,
  InMemoryAnalysisRepository,
  PrismaAnalysisRepository,
  createAccessHandler,
  createAnalyzeHandler,
  createClerkAuthenticator,
  createClerkMembershipVerifier,
  createDevPrincipalAuthenticator,
  createGetAnalysisHandler,
  createHealthHandler,
  createListAnalysesHandler,
  loadTenantRegistry,
  validateServerConfig,
  type AnalysisRepository,
  type Authenticator,
  type MembershipVerifier,
  type TenantRegistry,
} from '../src/api';
import { resolveCorsHeaders } from '../src/api/cors';
import { loadLocalEnv } from '../src/db/env';
import { disconnectPrisma, getPrismaClient } from '../src/db/prisma';

loadLocalEnv();

const host = process.env.HOST?.trim() || '127.0.0.1';
const port = Number(process.env.PORT ?? 8787);
const config = validateServerConfig(process.env, process.env.NODE_ENV === 'production');
// Kept out of the validated config object so it cannot be logged or serialized.
const clerkSecretKey = process.env.CLERK_SECRET_KEY?.trim() ?? '';

// Rate limiting (in-memory, per IP). Tenant-aware limits are not yet implemented.
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore) {
    if (now >= entry.resetAt) rateLimitStore.delete(key);
  }
}, RATE_LIMIT_WINDOW_MS).unref();

function rateLimit(key: string): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  if (!entry || now >= entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }
  entry.count += 1;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - entry.count, resetAt: entry.resetAt };
}

function createRepository(): AnalysisRepository {
  if (config.repositoryMode === 'memory') {
    console.log('Persistence: in-memory (development only)');
    return new InMemoryAnalysisRepository();
  }
  console.log('Persistence: PostgreSQL via Prisma');
  return new PrismaAnalysisRepository(getPrismaClient());
}

function createAuthenticator(): Authenticator {
  if (config.devHeaderAuth) {
    console.log('Authentication: explicit local principal adapter (dev only)');
    return createDevPrincipalAuthenticator({
      enabled: true,
      production: config.production,
      orgId: config.devPrincipalOrgId ?? '',
      userId: config.devPrincipalUserId ?? '',
    });
  }

  console.log('Authentication: Clerk bearer tokens (exact org_id)');
  return createClerkAuthenticator({
    secretKey: clerkSecretKey,
    authorizedParties: config.clerkAuthorizedParties,
    issuer: config.clerkIssuer,
  });
}

function createMembershipVerifier(): MembershipVerifier {
  if (config.devHeaderAuth) {
    // Dev-only explicit verifier: still allowlisted and server-configured.
    return {
      async verifyMembership(orgId: string, userId: string) {
        if (orgId === config.devPrincipalOrgId && userId === config.devPrincipalUserId) {
          return 'org:admin';
        }
        return null;
      },
    };
  }
  return createClerkMembershipVerifier({ secretKey: clerkSecretKey });
}

const tenantRegistry: TenantRegistry = loadTenantRegistry({
  path: config.tenantRegistryPath,
  json: config.tenantRegistryJson,
});
const repository = createRepository();
const authenticator = createAuthenticator();
const membershipVerifier = createMembershipVerifier();
const service = new AnalysisService({ repository });
const accessHandler = createAccessHandler({ authenticator, tenantRegistry, membershipVerifier });
const analyzeHandler = createAnalyzeHandler({ authenticator, service, tenantRegistry, membershipVerifier });
const getAnalysisHandler = createGetAnalysisHandler({ authenticator, repository, tenantRegistry, membershipVerifier });
const listAnalysesHandler = createListAnalysesHandler({ authenticator, repository, tenantRegistry, membershipVerifier });
const healthHandler = createHealthHandler();

function toWebRequest(request: IncomingMessage, url: URL): Request {
  const headers = new Headers();
  Object.entries(request.headers).forEach(([key, value]) => {
    if (value === undefined) return;
    headers.set(key, Array.isArray(value) ? value.join(',') : value);
  });
  const method = request.method ?? 'GET';
  const init: RequestInit & { duplex?: 'half' } = { method, headers };
  if (method !== 'GET' && method !== 'HEAD') {
    init.body = Readable.toWeb(request) as unknown as BodyInit;
    init.duplex = 'half';
  }
  return new Request(url, init);
}

const server = createServer(async (request, response) => {
  const target = request.url ?? '/';
  const base = `http://localhost:${port}`;
  if (!URL.canParse(target, base)) {
    response.writeHead(400, { 'cache-control': 'no-store' }).end();
    return;
  }

  const url = new URL(target, base);
  const origin = Array.isArray(request.headers.origin)
    ? request.headers.origin[0]
    : request.headers.origin ?? null;
  const corsHeaders = resolveCorsHeaders(origin, { allowedOrigins: config.corsOrigins });
  Object.entries(corsHeaders).forEach(([key, value]) => response.setHeader(key, value));

  const rate = url.pathname === '/health' ? null : rateLimit(request.socket.remoteAddress ?? 'unknown');
  if (rate) {
    response.setHeader('ratelimit-limit', String(RATE_LIMIT_MAX_REQUESTS));
    response.setHeader('ratelimit-remaining', String(rate.remaining));
    response.setHeader('ratelimit-reset', String(Math.ceil(rate.resetAt / 1000)));
    if (!rate.allowed) {
      response.statusCode = 429;
      response.setHeader('retry-after', String(Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000))));
      response.setHeader('cache-control', 'no-store');
      response.setHeader('content-type', 'application/json; charset=utf-8');
      response.end(JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' } }));
      return;
    }
  }

  if (request.method === 'OPTIONS') {
    response.statusCode = 204;
    response.end();
    return;
  }

  try {
    const webRequest = toWebRequest(request, url);
    let webResponse: Response;
    const runMatch = /^\/api\/analyses\/([^/]+)$/.exec(url.pathname);

    if (url.pathname === '/health') webResponse = healthHandler(webRequest);
    else if (url.pathname === '/api/access') webResponse = await accessHandler(webRequest);
    else if (url.pathname === '/api/analyses' && webRequest.method === 'GET') webResponse = await listAnalysesHandler(webRequest);
    else if (runMatch) webResponse = await getAnalysisHandler(webRequest, runMatch[1]);
    else if (url.pathname === '/api/analyses') webResponse = await analyzeHandler(webRequest);
    else webResponse = new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Route not found' } }), { status: 404, headers: { 'content-type': 'application/json; charset=utf-8' } });

    response.statusCode = webResponse.status;
    if (webResponse.status >= 500) console.error('API handler returned a server error');
    webResponse.headers.forEach((value, key) => { response.setHeader(key, value); });
    const body = await webResponse.arrayBuffer();
    response.end(Buffer.from(body));
  } catch {
    console.error('API request processing failed');
    response.statusCode = 500;
    response.setHeader('content-type', 'application/json; charset=utf-8');
    response.end(JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'The API could not process the request' } }));
  }
});

server.listen(port, host, () => {
  console.log(`PLA API listening on http://${host}:${port}`);
  console.log('Routes: GET /health, POST /api/analyses, GET /api/analyses, GET /api/analyses/:runId');
});

async function shutdown(): Promise<void> {
  server.close();
  await disconnectPrisma();
}
process.once('SIGINT', () => { void shutdown().then(() => process.exit(0)); });
process.once('SIGTERM', () => { void shutdown().then(() => process.exit(0)); });
