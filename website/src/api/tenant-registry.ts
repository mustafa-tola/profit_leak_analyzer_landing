import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { normalizeSellerId } from './service';

export type TenantStatus = 'active' | 'disabled';

export interface TenantRecord {
  clerkOrgId: string;
  status: TenantStatus;
  sellerCode: string;
  displayName: string;
  metadata?: Record<string, string>;
}

export interface TenantRegistry {
  version: 1;
  tenants: TenantRecord[];
  byOrgId: ReadonlyMap<string, TenantRecord>;
}

export interface TenantRegistrySource {
  path?: string;
  json?: string;
}

const metadataSchema = z.record(z.string().min(1), z.string());

const tenantSchema = z
  .object({
    clerkOrgId: z.string().min(1),
    status: z.enum(['active', 'disabled']),
    sellerCode: z.string().min(1),
    displayName: z.string().min(1),
    metadata: metadataSchema.optional(),
  })
  .strict();

const registrySchema = z
  .object({
    version: z.literal(1),
    tenants: z.array(tenantSchema),
  })
  .strict();

function formatIssues(issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>): string {
  return issues
    .map((issue) => `${issue.path.map(String).join('.') || '(root)'}: ${issue.message}`)
    .join('; ');
}

function normalizeTenant(record: z.infer<typeof tenantSchema>): TenantRecord {
  return {
    clerkOrgId: record.clerkOrgId,
    status: record.status,
    sellerCode: normalizeSellerId(record.sellerCode),
    displayName: record.displayName.trim(),
    ...(record.metadata ? { metadata: { ...record.metadata } } : {}),
  };
}

export function validateTenantRegistry(value: unknown): TenantRegistry {
  const parsed = registrySchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(`Tenant registry is invalid: ${formatIssues(parsed.error.issues)}`);
  }

  const byOrgId = new Map<string, TenantRecord>();
  for (const raw of parsed.data.tenants) {
    const tenant = normalizeTenant(raw);
    if (!tenant.sellerCode) {
      throw new Error(`Tenant registry is invalid: sellerCode for ${tenant.clerkOrgId} is empty`);
    }
    if (byOrgId.has(tenant.clerkOrgId)) {
      throw new Error(`Tenant registry is invalid: duplicate clerkOrgId ${tenant.clerkOrgId}`);
    }
    byOrgId.set(tenant.clerkOrgId, tenant);
  }

  return {
    version: 1,
    tenants: Array.from(byOrgId.values()),
    byOrgId,
  };
}

export function createStaticTenantRegistry(records: TenantRecord[]): TenantRegistry {
  return validateTenantRegistry({ version: 1, tenants: records });
}

export function loadTenantRegistry(source: TenantRegistrySource): TenantRegistry {
  const hasPath = Boolean(source.path && source.path.trim());
  const hasJson = Boolean(source.json && source.json.trim());
  if (hasPath && hasJson) {
    throw new Error('Tenant registry config is invalid: set PLA_TENANT_REGISTRY_PATH or PLA_TENANT_REGISTRY_JSON, not both');
  }
  if (!hasPath && !hasJson) {
    throw new Error('Tenant registry config is invalid: PLA_TENANT_REGISTRY_PATH or PLA_TENANT_REGISTRY_JSON is required');
  }

  let raw: string;
  try {
    raw = hasPath ? readFileSync(source.path as string, 'utf8') : (source.json as string);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Tenant registry could not be loaded: ${detail}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Tenant registry JSON is invalid: ${detail}`);
  }

  return validateTenantRegistry(parsed);
}

export function lookupTenant(registry: TenantRegistry, orgId: string): TenantRecord | null {
  return registry.byOrgId.get(orgId) ?? null;
}
