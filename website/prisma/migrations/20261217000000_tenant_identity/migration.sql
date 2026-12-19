-- Tenant identity foundation for PLA (additive, no backfill).
-- Invariants:
-- 1) New application-created analysis rows must include a non-null tenant_id.
-- 2) Legacy null-tenant rows remain inaccessible to the tenant-scoped API.
-- 3) tenant_id (Clerk org id) is the auth/authorization scope key.
-- 4) seller_id remains the business seller code used by the engine/output.

CREATE TYPE "TenantStatus" AS ENUM ('ACTIVE', 'DISABLED');

CREATE TABLE "tenants" (
    "clerk_org_id" VARCHAR(191) NOT NULL,
    "status" "TenantStatus" NOT NULL,
    "seller_code" VARCHAR(191) NOT NULL,
    "display_name" VARCHAR(191) NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tenants_pkey" PRIMARY KEY ("clerk_org_id")
);

ALTER TABLE "analysis_runs"
    ADD COLUMN "tenant_id" VARCHAR(191);

CREATE INDEX "analysis_runs_tenant_id_created_at_idx" ON "analysis_runs"("tenant_id", "created_at" DESC);
CREATE INDEX "analysis_runs_tenant_id_input_fingerprint_idx" ON "analysis_runs"("tenant_id", "input_fingerprint");
CREATE INDEX "analysis_runs_tenant_id_id_idx" ON "analysis_runs"("tenant_id", "id");

ALTER TABLE "analysis_runs"
    ADD CONSTRAINT "analysis_runs_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("clerk_org_id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
