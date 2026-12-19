import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { loadLocalEnv } from '../../db/env';
import { disconnectPrisma, getPrismaClient } from '../../db/prisma';
import { PrismaAnalysisRepository } from '../prisma-repository';
import { sampleRun } from './fixtures/persistence-run';

loadLocalEnv();

const enabled =
  process.env.PLA_TEST_DATABASE === '1' && Boolean(process.env.DATABASE_URL?.trim());
const dbDescribe = enabled ? describe : describe.skip;

const tenantId = `org_test_${randomUUID()}`;
const sellerId = `TEST-${randomUUID()}`;
const runId = randomUUID();
const run = sampleRun({ tenantId, sellerId, runId });

dbDescribe('PrismaAnalysisRepository with PostgreSQL', () => {
  const client = getPrismaClient();
  const repository = new PrismaAnalysisRepository(client);

  afterAll(async () => {
    await client.analysisRun.deleteMany({ where: { tenantId } });
    await client.tenant.deleteMany({ where: { clerkOrgId: tenantId } });
    await disconnectPrisma();
  });

  it('round-trips a run, source rows, and tenant isolation', async () => {
    await client.tenant.create({
      data: {
        clerkOrgId: tenantId,
        status: 'ACTIVE',
        sellerCode: sellerId,
        displayName: 'Integration test tenant',
      },
    });
    await repository.save(run);

    const stored = await repository.findById(tenantId, runId);
    expect(stored).not.toBeNull();
    expect(stored?.tenant_id).toBe(tenantId);
    expect(stored?.seller_id).toBe(sellerId);
    expect(stored?.as_of_date).toBe('2026-10-30');
    expect(stored?.source_rows.orders).toEqual([{ order_id: 'O-1', seller_id: sellerId }]);
    expect(stored?.source_files[0]?.filename).toBe('orders.csv');
    expect(stored?.result.output_hash).toBe(run.result.output_hash);

    expect(await repository.findById('OTHER-TENANT', runId)).toBeNull();
    expect(await repository.findById(sellerId, runId)).toBeNull();

    const listed = await repository.list(tenantId);
    expect(listed).toHaveLength(1);
    expect(listed[0].run_id).toBe(runId);

    const summaries = await repository.listSummaries(tenantId);
    expect(summaries).toHaveLength(1);
    expect(summaries[0].run_id).toBe(runId);
    expect(summaries[0]).not.toHaveProperty('source_rows');
  });
});
