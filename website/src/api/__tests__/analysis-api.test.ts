import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { SourceName } from '../../engine/types';
import type { Authenticator, OrgRole, VerifiedIdentity } from '../auth';
import { UPLOAD_SOURCES } from '../contracts';
import {
  createAnalyzeHandler,
  createGetAnalysisHandler,
  createListAnalysesHandler,
} from '../http';
import type { MembershipVerifier } from '../membership';
import { InMemoryAnalysisRepository } from '../persistence';
import { AnalysisService } from '../service';
import { createStaticTenantRegistry, type TenantRegistry } from '../tenant-registry';

const FIXTURE_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'engine',
  '__tests__',
  'fixtures',
  'regression',
);

const FIXTURE_FILES: Record<SourceName, string> = {
  orders: 'orders.csv',
  shipments: 'shipments.csv',
  settlements: 'settlements.csv',
  allocations: 'allocations.csv',
};

const TENANT_A = 'org_MixedCase_A';
const TENANT_B = 'org_MixedCase_B';
const TENANT_DISABLED = 'org_disabled';
const TENANT_UNKNOWN = 'org_unprovisioned';
const USER_ADMIN = 'user_admin';
const USER_MEMBER = 'user_member';
const AUTH_FAILED = 'auth_failed';

async function fixtureFile(source: SourceName): Promise<File> {
  const bytes = await readFile(join(FIXTURE_DIR, FIXTURE_FILES[source]));
  return new File([bytes], FIXTURE_FILES[source], { type: 'text/csv' });
}

const tenantRegistry: TenantRegistry = createStaticTenantRegistry([
  { clerkOrgId: TENANT_A, status: 'active', sellerCode: 'seller-demo', displayName: 'Tenant A' },
  { clerkOrgId: TENANT_B, status: 'active', sellerCode: 'other-seller', displayName: 'Tenant B' },
  { clerkOrgId: TENANT_DISABLED, status: 'disabled', sellerCode: 'disabled-seller', displayName: 'Disabled' },
]);

function authenticator(defaultUserId = USER_ADMIN): Authenticator {
  return async (request) => {
    const key = request.headers.get('x-test-auth') ?? '';
    const overrideUserId = request.headers.get('x-test-user') ?? undefined;
    if (key === 'missing') return { ok: false, code: 'AUTH_REQUIRED', message: 'Authentication is required' };
    if (key === 'invalid') return { ok: false, code: 'AUTH_INVALID', message: 'Invalid token' };
    if (key === AUTH_FAILED) return { ok: false, code: 'MEMBERSHIP_VERIFICATION_FAILED', message: 'Failed' };
    const orgId =
      key === TENANT_B ? TENANT_B
      : key === TENANT_DISABLED ? TENANT_DISABLED
      : key === TENANT_UNKNOWN ? TENANT_UNKNOWN
      : TENANT_A;
    const userId = overrideUserId ?? (key === USER_MEMBER || key === 'role_unknown' ? key : defaultUserId);
    const value: VerifiedIdentity = { userId, orgId };
    return { ok: true, value };
  };
}

const membershipVerifier: MembershipVerifier = {
  async verifyMembership(orgId: string, userId: string) {
    if (userId === 'not_a_member') return null;
    if (orgId === TENANT_A && userId === USER_MEMBER) return 'org:member';
    if (orgId === TENANT_A && userId === 'role_unknown') return 'custom_role' as unknown as OrgRole;
    return 'org:admin';
  },
};

function setup(options: { maxTotalBytes?: number; userId?: string } = {}) {
  let counter = 0;
  const repository = new InMemoryAnalysisRepository();
  const service = new AnalysisService({
    repository,
    now: () => new Date('2026-11-07T00:00:00.000Z'),
    idFactory: () => {
      counter += 1;
      return `00000000-0000-4000-8000-${counter.toString().padStart(12, '0')}`;
    },
  });
  const deps = {
    authenticator: authenticator(options.userId ?? USER_ADMIN),
    tenantRegistry,
    membershipVerifier,
  };
  const handler = createAnalyzeHandler({ ...deps, service, maxTotalBytes: options.maxTotalBytes });
  const getHandler = createGetAnalysisHandler({ ...deps, repository });
  const listHandler = createListAnalysesHandler({ ...deps, repository });
  return { repository, service, handler, getHandler, listHandler };
}

async function fixtureForm(overrides: Partial<Record<SourceName, File>> = {}): Promise<FormData> {
  const form = new FormData();
  for (const source of UPLOAD_SOURCES) {
    form.set(`${source}_file`, overrides[source] ?? (await fixtureFile(source)));
  }
  form.set('as_of_date', '2026-10-30');
  form.set('courier_rules', JSON.stringify([{ courier: 'TCS', settlement_days: 7 }]));
  return form;
}

function analyzeRequest(form: FormData, auth = TENANT_A, userId?: string): Request {
  const headers = new Headers();
  headers.set('x-test-auth', auth);
  if (userId) headers.set('x-test-user', userId);
  return new Request('http://localhost/api/analyses', { method: 'POST', headers, body: form });
}

function readRequest(auth = TENANT_A): Request {
  return new Request('http://localhost/api/analyses', { headers: { 'x-test-auth': auth } });
}

describe('POST /api/analyses', () => {
  it('rejects an oversized multipart body without a Content-Length before saving', async () => {
    const { handler, repository } = setup({ maxTotalBytes: 1024 });
    const request = analyzeRequest(await fixtureForm());
    expect(request.headers.has('content-length')).toBe(false);
    const response = await handler(request);
    expect(response.status).toBe(413);
    expect(await repository.list(TENANT_A)).toEqual([]);
  });

  it.each([
    ['orders.txt', 'text/plain'],
    ['orders.csv', 'application/pdf'],
  ])('rejects %s with media type %s before saving', async (filename, mediaType) => {
    const { handler, repository } = setup();
    const form = await fixtureForm({
      orders: new File(['unsupported format'], filename, { type: mediaType }),
    });
    const response = await handler(analyzeRequest(form));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toMatchObject({ code: 'VALIDATION_ERROR', message: 'orders_file must be a CSV file' });
    expect(body.error).not.toHaveProperty('stack');
    expect(await repository.list(TENANT_A)).toEqual([]);
  });

  it('returns 201 and persists counts that match the engine output', async () => {
    const { handler, repository } = setup();
    const response = await handler(analyzeRequest(await fixtureForm()));
    const body = (await response.json()) as {
      data: {
        run_id: string;
        seller_id: string;
        analysis_quality: string;
        counts: { source_rows: number; results: number; exceptions: number };
        verification: { persisted_counts_match: boolean };
        result: { results: unknown[]; exceptions: unknown[]; kpis_pkr: Record<string, string> };
      };
    };

    expect(response.status).toBe(201);
    expect(response.headers.get('x-analysis-quality')).toBe('PARTIAL_DATA');
    expect(body.data.analysis_quality).toBe('PARTIAL_DATA');
    expect(body.data.counts.source_rows).toBe(437);
    expect(body.data.result.kpis_pkr.outstanding_receivable_pkr).toBe('PKR 68,675.00');
    expect(body.data.verification.persisted_counts_match).toBe(true);
    expect(body.data).not.toHaveProperty('source_rows');
    expect(body.data).not.toHaveProperty('tenant_id');

    const stored = await repository.findById(TENANT_A, body.data.run_id);
    expect(stored).not.toBeNull();
    expect(stored?.tenant_id).toBe(TENANT_A);
    expect(stored?.seller_id).toBe('SELLER-DEMO');
    expect(stored?.counts.results).toBe(body.data.result.results.length);
    expect(stored?.counts.exceptions).toBe(body.data.result.exceptions.length);
  });

  it('keeps runs isolated by tenant and never accesses by seller alone', async () => {
    const { handler, repository } = setup();
    const responseA = await handler(analyzeRequest(await fixtureForm(), TENANT_A));
    const responseB = await handler(analyzeRequest(await fixtureForm(), TENANT_B));
    const bodyA = (await responseA.json()) as { data: { run_id: string; seller_id: string } };
    const bodyB = (await responseB.json()) as { data: { run_id: string; seller_id: string } };

    expect(bodyA.data.seller_id).toBe('SELLER-DEMO');
    expect(bodyB.data.seller_id).toBe('OTHER-SELLER');
    expect(await repository.findById(TENANT_A, bodyA.data.run_id)).not.toBeNull();
    expect(await repository.findById(TENANT_B, bodyA.data.run_id)).toBeNull();
    expect(await repository.findById(TENANT_A, bodyB.data.run_id)).toBeNull();
    expect(await repository.findById(TENANT_B, bodyB.data.run_id)).not.toBeNull();
    expect(await repository.list(TENANT_A)).toHaveLength(1);
    expect(await repository.list(TENANT_B)).toHaveLength(1);
  });

  it('ignores a seller_id form field and uses the provisioned seller', async () => {
    const { handler } = setup();
    const form = await fixtureForm();
    form.set('seller_id', 'OTHER-SELLER');
    const response = await handler(analyzeRequest(form));
    const body = (await response.json()) as { data: { seller_id: string } };
    expect(response.status).toBe(201);
    expect(body.data.seller_id).toBe('SELLER-DEMO');
  });

  it('denies members and allows admins to POST', async () => {
    const { handler, repository } = setup({ userId: USER_MEMBER });
    const denied = await handler(analyzeRequest(await fixtureForm(), USER_MEMBER));
    expect(denied.status).toBe(403);
    expect((await denied.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'ROLE_FORBIDDEN' },
    });

    const allowed = await handler(analyzeRequest(await fixtureForm(), TENANT_A, USER_ADMIN));
    expect(allowed.status).toBe(201);
    expect(await repository.list(TENANT_A)).toHaveLength(1);
  });

  it('denies unprovisioned, disabled, and unknown roles', async () => {
    const { handler } = setup({ userId: 'role_unknown' });

    const unprovisioned = await handler(
      analyzeRequest(await fixtureForm(), TENANT_UNKNOWN, 'user_admin'),
    );
    expect(unprovisioned.status).toBe(403);
    expect((await unprovisioned.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'TENANT_NOT_PROVISIONED' },
    });

    const disabled = await handler(analyzeRequest(await fixtureForm(), TENANT_DISABLED));
    expect(disabled.status).toBe(403);
    expect((await disabled.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'TENANT_DISABLED' },
    });

    const unknownRole = await handler(analyzeRequest(await fixtureForm(), TENANT_A));
    expect(unknownRole.status).toBe(403);
    expect((await unknownRole.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'ROLE_FORBIDDEN' },
    });

    const notMember = await handler(analyzeRequest(await fixtureForm(), TENANT_A, 'not_a_member'));
    expect(notMember.status).toBe(403);
    expect((await notMember.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'ROLE_FORBIDDEN' },
    });
  });

  it('maps auth failures to 401/403/503', async () => {
    const { handler } = setup();
    const required = await handler(analyzeRequest(await fixtureForm(), 'missing'));
    expect(required.status).toBe(401);
    expect((await required.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'AUTH_REQUIRED' },
    });

    const invalid = await handler(analyzeRequest(await fixtureForm(), 'invalid'));
    expect(invalid.status).toBe(401);
    expect((await invalid.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'AUTH_INVALID' },
    });

    const membership = await handler(analyzeRequest(await fixtureForm(), AUTH_FAILED));
    expect(membership.status).toBe(503);
    expect((await membership.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'MEMBERSHIP_VERIFICATION_FAILED' },
    });
  });

  it('returns 415 for non-multipart requests', async () => {
    const { handler } = setup();
    const response = await handler(
      new Request('http://localhost/api/analyses', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-test-auth': TENANT_A },
        body: '{}',
      }),
    );
    expect(response.status).toBe(415);
  });

  it('returns 400 when a required file is missing', async () => {
    const { handler } = setup();
    const form = await fixtureForm();
    form.delete('settlements_file');
    const response = await handler(analyzeRequest(form));
    const body = (await response.json()) as {
      error: { code: string; details: Array<{ path: string }> };
    };
    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details.map((issue) => issue.path)).toContain('settlements_file');
  });

  it('returns 422 when a required CSV column is missing', async () => {
    const { handler } = setup();
    const form = await fixtureForm({
      orders: new File(
        ['seller_id,order_id,order_date,order_status\nSELLER-DEMO,ORD-1,2026-10-01,confirmed\n'],
        'orders.csv',
        { type: 'text/csv' },
      ),
    });
    const response = await handler(analyzeRequest(form));
    const body = (await response.json()) as {
      error: { code: string; details: Array<{ column: string }> };
    };
    expect(response.status).toBe(422);
    expect(body.error.code).toBe('MISSING_REQUIRED_COLUMN');
    expect(body.error.details.some((detail) => detail.column === 'cod_amount_pkr')).toBe(true);
  });

  it('returns 400 for an invalid as_of_date', async () => {
    const { handler } = setup();
    const form = await fixtureForm();
    form.set('as_of_date', '2026-02-30');
    const response = await handler(analyzeRequest(form));
    expect(response.status).toBe(400);
    expect((await response.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'VALIDATION_ERROR' },
    });
  });

  it('returns 413 when the combined upload limit is exceeded', async () => {
    const { handler } = setup({ maxTotalBytes: 10 });
    const response = await handler(analyzeRequest(await fixtureForm()));
    expect(response.status).toBe(413);
    expect((await response.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'UPLOAD_TOO_LARGE' },
    });
  });

  it('returns NO_VALID_SETTLEMENTS when every settlement row is rejected', async () => {
    const { handler } = setup();
    const form = new FormData();
    form.set(
      'orders_file',
      new File(
        ['seller_id,order_id,order_date,cod_amount_pkr,order_status\nSELLER-DEMO,ORD-1,2026-10-01,1000.00,confirmed\n'],
        'orders.csv',
        { type: 'text/csv' },
      ),
    );
    form.set(
      'shipments_file',
      new File(
        ['seller_id,shipment_id,order_id,tracking_number,courier,booked_date,status,cod_collected_pkr,contracted_delivery_fee_pkr,contracted_rto_fee_pkr\nSELLER-DEMO,SHP-1,ORD-1,TRK-1,TCS,2026-10-02,delivered,1000.00,100.00,0.00\n'],
        'shipments.csv',
        { type: 'text/csv' },
      ),
    );
    form.set(
      'settlements_file',
      new File(
        ['seller_id,settlement_id,courier,settlement_date,entry_type,gross_cod_pkr,delivery_fees_pkr,rto_fees_pkr,other_deductions_pkr,net_paid_pkr\nSELLER-DEMO,SET-1,TCS,2026-10-20,PAYMENT,1000.00,100.00,0.00,0.00,INVALID\n'],
        'settlements.csv',
        { type: 'text/csv' },
      ),
    );
    form.set('as_of_date', '2026-10-30');

    const response = await handler(analyzeRequest(form));
    const body = (await response.json()) as {
      data: { analysis_quality: string; valid_counts: { settlements: number }; verification: { persisted_counts_match: boolean } };
    };
    expect(response.status).toBe(201);
    expect(body.data.analysis_quality).toBe('NO_VALID_SETTLEMENTS');
    expect(body.data.valid_counts.settlements).toBe(0);
    expect(body.data.verification.persisted_counts_match).toBe(true);
  });

  it('uses a stable input fingerprint and creates a new run for a repeat upload', async () => {
    const { handler } = setup();
    const first = (await (await handler(analyzeRequest(await fixtureForm()))).json()) as {
      data: { run_id: string; input_fingerprint: string; output_hash: string };
    };
    const second = (await (await handler(analyzeRequest(await fixtureForm()))).json()) as {
      data: { run_id: string; input_fingerprint: string; output_hash: string };
    };
    expect(first.data.run_id).not.toBe(second.data.run_id);
    expect(first.data.input_fingerprint).toBe(second.data.input_fingerprint);
    expect(first.data.output_hash).toBe(second.data.output_hash);
  });

  it('returns 405 for non-POST methods', async () => {
    const { handler } = setup();
    const response = await handler(new Request('http://localhost/api/analyses'));
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('POST');
  });
});

describe('GET /api/analyses', () => {
  it('returns public runs without source rows and enforces tenant isolation', async () => {
    const { handler, getHandler, listHandler } = setup();
    const upload = await handler(analyzeRequest(await fixtureForm(), TENANT_A));
    const uploadBody = (await upload.json()) as { data: { run_id: string } };
    const runId = uploadBody.data.run_id;

    const detail = await getHandler(readRequest(TENANT_A), runId);
    const detailBody = (await detail.json()) as { data: { run_id: string; counts: { source_rows: number } } };
    expect(detail.status).toBe(200);
    expect(detail.headers.get('x-analysis-quality')).toBe('PARTIAL_DATA');
    expect(detailBody.data.run_id).toBe(runId);
    expect(detailBody.data).not.toHaveProperty('source_rows');
    expect(detailBody.data).not.toHaveProperty('tenant_id');

    const otherDetail = await getHandler(readRequest(TENANT_B), runId);
    expect(otherDetail.status).toBe(404);
    expect((await otherDetail.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'ANALYSIS_NOT_FOUND' },
    });

    const list = await listHandler(readRequest(TENANT_A));
    const listBody = (await list.json()) as {
      data: Array<{
        persistence_version: string;
        run_id: string;
        seller_id: string;
        created_at: string;
        as_of_date: string | null;
        engine_version: string;
        schema_version: string;
        mapping_version: string;
        input_fingerprint: string;
        analysis_quality: string;
        quality_message: string;
        output_hash: string;
        counts: { source_rows: number };
        kpis_pkr: Record<string, string>;
        verification: { persisted_counts_match: boolean };
      }>;
    };
    expect(list.status).toBe(200);
    expect(listBody.data).toHaveLength(1);
    expect(Object.keys(listBody.data[0]).sort()).toEqual([
      'analysis_quality',
      'as_of_date',
      'counts',
      'created_at',
      'engine_version',
      'input_fingerprint',
      'kpis_pkr',
      'mapping_version',
      'output_hash',
      'persistence_version',
      'quality_message',
      'run_id',
      'schema_version',
      'seller_id',
      'verification',
    ]);
    expect(listBody.data[0]).toMatchObject({
      persistence_version: 'pla-persistence-v1',
      run_id: runId,
      seller_id: 'SELLER-DEMO',
      as_of_date: '2026-10-30',
      analysis_quality: 'PARTIAL_DATA',
      counts: { source_rows: 437 },
      kpis_pkr: { outstanding_receivable_pkr: 'PKR 68,675.00' },
      verification: { persisted_counts_match: true },
    });
    expect(listBody.data[0]).not.toHaveProperty('tenant_id');
    expect(listBody.data[0]).not.toHaveProperty('source_rows');
    expect(listBody.data[0]).not.toHaveProperty('result');
    expect(listBody.data[0]).not.toHaveProperty('rules');
    expect(listBody.data[0]).not.toHaveProperty('coverage');

    const otherList = await listHandler(readRequest(TENANT_B));
    const otherListBody = (await otherList.json()) as { data: unknown[]; count: number };
    expect(otherListBody).toEqual({ data: [], next_cursor: undefined, count: 0 });
  });

  it('scopes reads and lists by the exact tenant id, preserving case', async () => {
    const { handler, repository } = setup();
    const upload = await handler(analyzeRequest(await fixtureForm(), TENANT_A));
    const runId = ((await upload.json()) as { data: { run_id: string } }).data.run_id;
    const wrongCaseTenant = TENANT_A.toLowerCase();
    expect(wrongCaseTenant).not.toBe(TENANT_A);

    expect(await repository.findById(wrongCaseTenant, runId)).toBeNull();
    expect(await repository.list(wrongCaseTenant)).toEqual([]);
    expect(await repository.listSummaries(wrongCaseTenant)).toEqual([]);

    const wrongCaseAuth: Authenticator = async () => ({
      ok: true,
      value: { userId: USER_ADMIN, orgId: wrongCaseTenant },
    });
    const deps = { authenticator: wrongCaseAuth, tenantRegistry, membershipVerifier };
    const detail = await createGetAnalysisHandler({ ...deps, repository })(readRequest(), runId);
    expect(detail.status).toBe(403);
    expect((await detail.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'TENANT_NOT_PROVISIONED' },
    });

    const list = await createListAnalysesHandler({ ...deps, repository })(readRequest());
    expect(list.status).toBe(403);
    expect((await list.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'TENANT_NOT_PROVISIONED' },
    });
  });

  it('does not share runs between independent repository instances', async () => {
    // Process-local simulation only: separate instances stand in for separate
    // server lifetimes; this is not a real server restart.
    const firstLifetime = new InMemoryAnalysisRepository();
    const secondLifetime = new InMemoryAnalysisRepository();
    const service = new AnalysisService({
      repository: firstLifetime,
      now: () => new Date('2026-11-07T00:00:00.000Z'),
      idFactory: () => '00000000-0000-4000-8000-000000000001',
    });
    const handler = createAnalyzeHandler({
      authenticator: authenticator(),
      service,
      tenantRegistry,
      membershipVerifier,
    });
    const upload = await handler(analyzeRequest(await fixtureForm()));
    const runId = ((await upload.json()) as { data: { run_id: string } }).data.run_id;

    expect(await firstLifetime.findById(TENANT_A, runId)).not.toBeNull();
    expect(await secondLifetime.findById(TENANT_A, runId)).toBeNull();
    expect(await secondLifetime.list(TENANT_A)).toEqual([]);
    expect(await secondLifetime.listSummaries(TENANT_A)).toEqual([]);
  });

  it('returns 503 before provisioning when membership verification fails', async () => {
    const { repository } = setup();
    const failingVerifier: MembershipVerifier = {
      async verifyMembership() {
        throw new Error('membership service unavailable');
      },
    };
    const handler = createListAnalysesHandler({
      authenticator: authenticator(),
      repository,
      tenantRegistry,
      membershipVerifier: failingVerifier,
    });
    const response = await handler(readRequest(TENANT_UNKNOWN));
    expect(response.status).toBe(503);
    expect((await response.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'MEMBERSHIP_VERIFICATION_FAILED' },
    });
  });

  it('returns 404 for malformed run ids', async () => {
    const { getHandler } = setup();
    const response = await getHandler(readRequest(), 'not-a-uuid');
    expect(response.status).toBe(404);
  });

  it('returns 401 without auth and 405 for POST', async () => {
    const { getHandler, listHandler } = setup();
    const missing = new Request('http://localhost/api/analyses', { headers: { 'x-test-auth': 'missing' } });
    const unauthenticated = await getHandler(missing, '11111111-1111-4111-8111-111111111111');
    expect(unauthenticated.status).toBe(401);
    expect((await unauthenticated.json()) as { error: { code: string } }).toMatchObject({
      error: { code: 'AUTH_REQUIRED' },
    });

    const wrongMethod = await listHandler(
      new Request('http://localhost/api/analyses', { method: 'POST', headers: { 'x-test-auth': TENANT_A } }),
    );
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get('allow')).toBe('GET');
  });
});
