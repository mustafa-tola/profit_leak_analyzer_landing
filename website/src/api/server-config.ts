export interface ServerConfigEnv {
  NODE_ENV?: string;
  PLA_DEV_HEADER_AUTH?: string;
  PLA_DEV_PRINCIPAL_ORG_ID?: string;
  PLA_DEV_PRINCIPAL_USER_ID?: string;
  CLERK_SECRET_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
  CLERK_ISSUER?: string;
  CLERK_SELLER_CLAIM?: string;
  PLA_TENANT_REGISTRY_PATH?: string;
  PLA_TENANT_REGISTRY_JSON?: string;
  PLA_CORS_ORIGINS?: string;
  PLA_REPOSITORY?: string;
  DATABASE_URL?: string;
}

export interface ValidatedServerConfig {
  production: boolean;
  devHeaderAuth: boolean;
  devPrincipalOrgId?: string;
  devPrincipalUserId?: string;
  clerkAuthorizedParties?: string[];
  clerkIssuer?: string;
  corsOrigins: string[];
  repositoryMode: 'memory' | 'prisma';
  tenantRegistryPath?: string;
  tenantRegistryJson?: string;
}

function parseList(value: string | undefined): string[] | undefined {
  const items = value
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items && items.length > 0 ? items : undefined;
}

function isHttpsOrigin(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && url.origin === value;
}

function isOrigin(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.origin === value;
}

function requireHttpsOrigins(name: string, origins: string[] | undefined, production: boolean): void {
  if (!production) return;
  if (!origins?.length || !origins.every(isHttpsOrigin)) {
    throw new Error(`${name} must contain explicit HTTPS origins in production`);
  }
}

export function validateServerConfig(
  env: ServerConfigEnv,
  production = env.NODE_ENV === 'production',
): ValidatedServerConfig {
  const devHeaderAuth = env.PLA_DEV_HEADER_AUTH === '1';
  if (production && devHeaderAuth) {
    throw new Error('Development header authentication is disabled in production');
  }

  const configuredCors = parseList(env.PLA_CORS_ORIGINS);
  if (configuredCors?.some((origin) => !isOrigin(origin))) {
    throw new Error('PLA_CORS_ORIGINS must contain explicit origins');
  }
  requireHttpsOrigins('PLA_CORS_ORIGINS', configuredCors, production);
  const corsOrigins = configuredCors ?? ['http://localhost:5173'];

  const configuredRepository = env.PLA_REPOSITORY?.trim().toLowerCase();
  const repositoryMode =
    configuredRepository === 'memory' || configuredRepository === 'prisma'
      ? configuredRepository
      : env.DATABASE_URL
        ? 'prisma'
        : 'memory';
  if (configuredRepository && repositoryMode !== configuredRepository) {
    throw new Error('PLA_REPOSITORY must be "prisma" or "memory"');
  }
  if (production && repositoryMode !== 'prisma') {
    throw new Error('Production requires PostgreSQL persistence');
  }
  if (repositoryMode === 'prisma' && !env.DATABASE_URL?.trim()) {
    throw new Error('DATABASE_URL is required for PostgreSQL persistence');
  }

  const tenantRegistryPath = env.PLA_TENANT_REGISTRY_PATH?.trim() || undefined;
  const tenantRegistryJson = env.PLA_TENANT_REGISTRY_JSON?.trim() || undefined;
  if (tenantRegistryPath && tenantRegistryJson) {
    throw new Error('Set PLA_TENANT_REGISTRY_PATH or PLA_TENANT_REGISTRY_JSON, not both');
  }
  if (!tenantRegistryPath && !tenantRegistryJson) {
    throw new Error('Tenant registry is required: set PLA_TENANT_REGISTRY_PATH or PLA_TENANT_REGISTRY_JSON');
  }

  if (env.CLERK_SELLER_CLAIM && env.CLERK_SELLER_CLAIM.trim() !== 'org_id') {
    throw new Error('CLERK_SELLER_CLAIM must be org_id or unset; tenant identity is derived from verified Clerk org_id claims');
  }

  const clerkSecretKey = env.CLERK_SECRET_KEY?.trim() || undefined;
  const clerkAuthorizedParties = parseList(env.CLERK_AUTHORIZED_PARTIES);
  if (clerkAuthorizedParties?.some((origin) => !isOrigin(origin))) {
    throw new Error('CLERK_AUTHORIZED_PARTIES must contain explicit origins');
  }
  requireHttpsOrigins('CLERK_AUTHORIZED_PARTIES', clerkAuthorizedParties, production);
  const clerkIssuer = env.CLERK_ISSUER?.trim() || undefined;

  if (devHeaderAuth) {
    const devPrincipalOrgId = env.PLA_DEV_PRINCIPAL_ORG_ID?.trim() || undefined;
    const devPrincipalUserId = env.PLA_DEV_PRINCIPAL_USER_ID?.trim() || undefined;
    if (!devPrincipalOrgId || !devPrincipalUserId) {
      throw new Error('PLA_DEV_PRINCIPAL_ORG_ID and PLA_DEV_PRINCIPAL_USER_ID are required when PLA_DEV_HEADER_AUTH=1');
    }
    return {
      production,
      devHeaderAuth: true,
      devPrincipalOrgId,
      devPrincipalUserId,
      clerkAuthorizedParties,
      clerkIssuer,
      corsOrigins,
      repositoryMode,
      tenantRegistryPath,
      tenantRegistryJson,
    };
  }

  if (!clerkSecretKey) {
    throw new Error('CLERK_SECRET_KEY is required unless PLA_DEV_HEADER_AUTH=1 for local development');
  }
  if (!clerkAuthorizedParties?.length) {
    throw new Error('CLERK_AUTHORIZED_PARTIES is required for Clerk authentication');
  }
  if (production && !clerkIssuer) {
    throw new Error('CLERK_ISSUER is required in production');
  }

  return {
    production,
    devHeaderAuth: false,
    clerkAuthorizedParties,
    clerkIssuer,
    corsOrigins,
    repositoryMode,
    tenantRegistryPath,
    tenantRegistryJson,
  };
}
