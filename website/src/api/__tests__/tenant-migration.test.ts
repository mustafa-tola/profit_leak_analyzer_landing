import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const migrationPath = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  '..',
  'prisma',
  'migrations',
  '20261217000000_tenant_identity',
  'migration.sql',
);

describe('tenant identity migration', () => {
  const sql = readFileSync(migrationPath, 'utf8');

  it('contains additive tenant table, column, enum, and indexes', () => {
    expect(sql).toContain('CREATE TYPE "TenantStatus"');
    expect(sql).toContain('CREATE TABLE "tenants"');
    expect(sql).toContain('ADD COLUMN "tenant_id" VARCHAR(191)');
    expect(sql).toContain('CREATE INDEX "analysis_runs_tenant_id_created_at_idx"');
    expect(sql).toContain('CREATE INDEX "analysis_runs_tenant_id_input_fingerprint_idx"');
    expect(sql).toContain('CREATE INDEX "analysis_runs_tenant_id_id_idx"');
    expect(sql).toContain('FOREIGN KEY ("tenant_id") REFERENCES "tenants"("clerk_org_id")');
  });

  it('does not drop, rename, or backfill existing data', () => {
    const statements = sql
      .split(';')
      .map((statement) => statement.replace(/--[^\n]*/g, '').trim().toUpperCase())
      .filter(Boolean);
    expect(statements.join(';')).not.toContain('DROP ');
    expect(statements.join(';')).not.toContain('ALTER COLUMN');
    expect(statements.join(';')).not.toMatch(/^UPDATE /m);
    expect(statements.join(';')).not.toMatch(/NOT NULL DEFAULT '[^']+'/);
  });

  it('documents tenant/seller invariants', () => {
    expect(sql).toContain('non-null tenant_id');
    expect(sql).toContain('Legacy null-tenant rows remain inaccessible');
    expect(sql).toContain('business seller code');
  });
});
