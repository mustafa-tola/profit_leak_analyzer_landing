import type { PrismaClient } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { PrismaAnalysisRepository } from '../prisma-repository';
import type { PersistedAnalysisRun } from '../persistence';
import {
  SAMPLE_OUTPUT_HASH,
  SAMPLE_RUN_ID,
  SAMPLE_TENANT_ID,
  sampleRun,
} from './fixtures/persistence-run';

function prismaRecord(run: PersistedAnalysisRun) {
  return {
    id: run.run_id,
    tenantId: run.tenant_id,
    sellerId: run.seller_id,
    persistenceVersion: run.persistence_version,
    createdAt: new Date(run.created_at),
    asOfDate: new Date(`${run.as_of_date}T00:00:00.000Z`),
    engineVersion: run.engine_version,
    schemaVersion: run.schema_version,
    mappingVersion: run.mapping_version,
    inputFingerprint: run.input_fingerprint,
    analysisQuality: run.result.analysis_quality,
    outputHash: run.result.output_hash,
    rules: run.rules,
    coverage: run.coverage,
    result: run.result,
    counts: run.counts,
    verification: run.verification,
    sourceFiles: run.source_files.map((file, index) => ({
      id: `source-file-${index}`,
      runId: run.run_id,
      ...file,
      sizeBytes: file.size_bytes,
      rowCount: file.row_count,
      schemaVersion: file.schema_version,
      mappingVersion: file.mapping_version,
    })),
    sourceRows: run.source_rows.orders.map((data, rowIndex) => ({
      id: BigInt(rowIndex + 1),
      runId: run.run_id,
      source: 'orders',
      rowIndex,
      data,
    })),
  };
}

function fakeClient(run: PersistedAnalysisRun, tenantIdOverride?: string | null) {
  const calls: {
    create?: unknown;
    findFirst?: unknown;
    findMany?: unknown;
    sourceFiles?: unknown[];
    sourceRows?: unknown[];
  } = {};
  const record = {
    ...prismaRecord(run),
    ...(tenantIdOverride === undefined ? {} : { tenantId: tenantIdOverride }),
  };

  const transactionClient = {
    analysisRun: {
      create: async (args: unknown) => {
        calls.create = args;
        return record;
      },
      findFirst: async (args: unknown) => {
        calls.findFirst = args;
        return record;
      },
      findMany: async (args: unknown) => {
        calls.findMany = args;
        return [record];
      },
    },
    sourceFile: {
      createMany: async (args: { data: unknown[] }) => {
        calls.sourceFiles = args.data;
        return { count: args.data.length };
      },
    },
    sourceRow: {
      createMany: async (args: { data: unknown[] }) => {
        calls.sourceRows = [...(calls.sourceRows ?? []), ...args.data];
        return { count: args.data.length };
      },
    },
  };

  const client = {
    ...transactionClient,
    $transaction: async (callback: (tx: unknown) => Promise<unknown>) => callback(transactionClient),
  } as unknown as PrismaClient;

  return { client, calls, record };
}

function fakeExactTenantClient(run: PersistedAnalysisRun) {
  const calls: { findFirst?: unknown; findMany?: unknown } = {};
  const record = prismaRecord(run);
  const client = {
    analysisRun: {
      findFirst: async (args: unknown) => {
        calls.findFirst = args;
        const where = (args as { where: { tenantId: string } }).where;
        return where.tenantId === run.tenant_id ? record : null;
      },
      findMany: async (args: unknown) => {
        calls.findMany = args;
        const where = (args as { where: { tenantId: string } }).where;
        return where.tenantId === run.tenant_id ? [record] : [];
      },
    },
  } as unknown as PrismaClient;

  return { client, calls };
}

describe('PrismaAnalysisRepository', () => {
  it('writes tenant-scoped runs with source rows', async () => {
    const run = sampleRun();
    const { client, calls } = fakeClient(run);
    const repository = new PrismaAnalysisRepository(client);

    await repository.save(run);

    const create = calls.create as { data: { tenantId: string; sellerId: string; id: string } };
    expect(create.data.tenantId).toBe(SAMPLE_TENANT_ID);
    expect(create.data.sellerId).toBe('SELLER-DEMO');
    expect(create.data.id).toBe(SAMPLE_RUN_ID);
    expect(calls.sourceRows).toHaveLength(1);
    expect(calls.sourceFiles).toHaveLength(1);
  });

  it('rejects saving a run without tenant scope', async () => {
    const { client } = fakeClient(sampleRun());
    const repository = new PrismaAnalysisRepository(client);
    const run = sampleRun({ tenantId: '' });

    await expect(repository.save(run)).rejects.toThrow('tenant_id is required');
  });

  it('uses the stored tenant id exactly, including case, for reads and lists', async () => {
    const run = sampleRun({ tenantId: 'org_MixedCase_A' });
    const { client, calls } = fakeExactTenantClient(run);
    const repository = new PrismaAnalysisRepository(client);
    const wrongCaseTenant = 'org_mixedcase_a';

    await expect(repository.findById(wrongCaseTenant, SAMPLE_RUN_ID)).resolves.toBeNull();
    await expect(repository.listSummaries(wrongCaseTenant)).resolves.toEqual([]);
    expect(calls.findFirst).toMatchObject({
      where: { id: SAMPLE_RUN_ID, tenantId: wrongCaseTenant },
    });
    expect(calls.findMany).toMatchObject({ where: { tenantId: wrongCaseTenant } });
  });

  it('never exposes legacy rows with a null tenant through tenant-scoped reads', async () => {
    // Nullable tenant_id is an accepted deferral for untouched legacy rows;
    // the repository refuses to map them as tenant-scoped runs.
    const run = sampleRun();
    const { client, calls } = fakeClient(run, null);
    const repository = new PrismaAnalysisRepository(client);

    await expect(repository.findById(SAMPLE_TENANT_ID, SAMPLE_RUN_ID)).rejects.toThrow('missing tenant scope');
    await expect(repository.listSummaries(SAMPLE_TENANT_ID)).rejects.toThrow('missing tenant scope');
    expect(calls.findFirst).toMatchObject({
      where: { id: SAMPLE_RUN_ID, tenantId: SAMPLE_TENANT_ID },
    });
  });

  it('reads a run back with source rows and tenant scoping', async () => {
    const run = sampleRun();
    const { client, calls } = fakeClient(run);
    const repository = new PrismaAnalysisRepository(client);

    const stored = await repository.findById(SAMPLE_TENANT_ID, SAMPLE_RUN_ID);

    expect(calls.findFirst).toMatchObject({
      where: { id: SAMPLE_RUN_ID, tenantId: SAMPLE_TENANT_ID },
    });
    expect((calls.findFirst as { where: Record<string, unknown> }).where).not.toHaveProperty('sellerId');
    expect(stored).not.toBeNull();
    expect(stored?.tenant_id).toBe(SAMPLE_TENANT_ID);
    expect(stored?.seller_id).toBe('SELLER-DEMO');
    expect(stored?.as_of_date).toBe('2026-10-30');
    expect(stored?.source_rows.orders).toEqual([{ order_id: 'O-1', seller_id: 'SELLER-DEMO' }]);
    expect(stored?.result.output_hash).toBe(SAMPLE_OUTPUT_HASH);
  });

  it('lists only the requested tenant', async () => {
    const run = sampleRun();
    const { client, calls } = fakeClient(run);
    const repository = new PrismaAnalysisRepository(client);

    const runs = await repository.list(SAMPLE_TENANT_ID);

    expect(calls.findMany).toMatchObject({ where: { tenantId: SAMPLE_TENANT_ID } });
    expect((calls.findMany as { where: Record<string, unknown> }).where).not.toHaveProperty('sellerId');
    expect(runs).toHaveLength(1);
    expect(runs[0].tenant_id).toBe(SAMPLE_TENANT_ID);
  });

  it('lists lightweight summaries without source rows', async () => {
    const run = sampleRun();
    const { client, calls } = fakeClient(run);
    const repository = new PrismaAnalysisRepository(client);

    const summaries = await repository.listSummaries(SAMPLE_TENANT_ID);

    expect(calls.findMany).toMatchObject({ where: { tenantId: SAMPLE_TENANT_ID } });
    const query = calls.findMany as { select: Record<string, boolean> };
    expect(query.select.tenantId).toBe(true);
    expect(query.select.analysisQuality).toBe(true);
    expect(query.select.sourceRows).toBeUndefined();
    expect(summaries[0]).not.toHaveProperty('source_rows');
    expect(summaries[0]).not.toHaveProperty('result');
    expect(summaries[0].tenant_id).toBe(SAMPLE_TENANT_ID);
    expect(summaries[0].analysis_quality).toBe('CLEAN');
  });
});
