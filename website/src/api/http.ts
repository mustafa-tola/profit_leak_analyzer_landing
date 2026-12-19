import { IngestionError } from '../ingestion/errors';
import type { SourceName } from '../engine/types';
import type { Authenticator, AuthResult, AuthorizedContext, Capability, VerifiedIdentity } from './auth';
import {
  FILE_FIELDS,
  REQUIRED_FILE_SOURCES,
  UPLOAD_SOURCES,
  parseAnalyzeFields,
} from './contracts';
import { ApiError, RequestValidationError } from './errors';
import type {
  AnalysisRepository,
  PersistedAnalysisRun,
  PersistedAnalysisSummary,
} from './persistence';
import type { AnalysisService, UploadFiles } from './service';
import { authorizeTenant, hasCapability } from './tenant-authorization';
import type { MembershipVerifier } from './membership';
import type { TenantRegistry } from './tenant-registry';

export interface AnalyzeHandlerDeps {
  authenticator: Authenticator;
  service: AnalysisService;
  tenantRegistry: TenantRegistry;
  membershipVerifier: MembershipVerifier;
  maxTotalBytes?: number;
}

export type AnalyzeHandler = (request: Request) => Promise<Response>;

const DEFAULT_MAX_TOTAL_BYTES = 40 * 1024 * 1024;
const CSV_MEDIA_TYPES = new Set(['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel']);
const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
};

function json(status: number, body: unknown, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function isFile(value: unknown): value is File {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as File).arrayBuffer === 'function' &&
    typeof (value as File).name === 'string' &&
    typeof (value as File).size === 'number'
  );
}

function errorBody(code: string, message: string, details?: unknown) {
  return {
    error: {
      code,
      message,
      ...(details === undefined ? {} : { details }),
    },
  };
}

function ingestionStatus(code: string): number {
  if (code === 'FILE_TOO_LARGE') return 413;
  if (code === 'UNSUPPORTED_FILE_TYPE') return 415;
  return 422;
}

function authStatus(code: string): number {
  switch (code) {
    case 'AUTH_REQUIRED':
    case 'AUTH_INVALID':
    case 'ORG_ID_CONFLICT':
      return 401;
    case 'ORG_REQUIRED':
    case 'TENANT_NOT_PROVISIONED':
    case 'TENANT_DISABLED':
    case 'ROLE_FORBIDDEN':
      return 403;
    case 'MEMBERSHIP_VERIFICATION_FAILED':
    case 'TENANT_CONFIG_INVALID':
      return 503;
    default:
      return 401;
  }
}

function authFailure(code: string, message: string): Response {
  return json(authStatus(code), errorBody(code, message));
}

/**
 * Recursively strip raw/audit fields from the engine result before exposing it
 * publicly. `raw` fields contain verbatim source row data and must never be
 * returned through the public API.
 */
function stripRawFields(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripRawFields);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'raw') continue;
      out[key] = stripRawFields(val);
    }
    return out;
  }
  return value;
}

/**
 * Public representation of an analysis run. Source rows are audit evidence and
 * are deliberately excluded from API responses.
 */
export function toPublicAnalysisRun(stored: PersistedAnalysisRun) {
  return {
    persistence_version: stored.persistence_version,
    run_id: stored.run_id,
    seller_id: stored.seller_id,
    created_at: stored.created_at,
    as_of_date: stored.as_of_date,
    engine_version: stored.engine_version,
    schema_version: stored.schema_version,
    mapping_version: stored.mapping_version,
    input_fingerprint: stored.input_fingerprint,
    analysis_quality: stored.result.analysis_quality,
    quality_message: stored.result.quality_message,
    output_hash: stored.result.output_hash,
    input_counts: stored.result.input_counts,
    valid_counts: stored.result.valid_counts,
    kpis_pkr: stored.result.kpis_pkr,
    counts: stored.counts,
    verification: stored.verification,
    source_files: stored.source_files,
    result: stripRawFields(stored.result),
  };
}

/**
 * Public representation of a list summary. It exposes only the fields the
 * workspace list consumes and omits internal tenant scope and full-payload data.
 */
export function toPublicAnalysisSummary(stored: PersistedAnalysisSummary) {
  return {
    persistence_version: stored.persistence_version,
    run_id: stored.run_id,
    seller_id: stored.seller_id,
    created_at: stored.created_at,
    as_of_date: stored.as_of_date,
    engine_version: stored.engine_version,
    schema_version: stored.schema_version,
    mapping_version: stored.mapping_version,
    input_fingerprint: stored.input_fingerprint,
    analysis_quality: stored.analysis_quality,
    quality_message: stored.quality_message,
    output_hash: stored.output_hash,
    counts: stored.counts,
    kpis_pkr: stored.kpis_pkr,
    verification: stored.verification,
  };
}

async function authorizeRequest(
  request: Request,
  deps: { authenticator: Authenticator; tenantRegistry: TenantRegistry; membershipVerifier: MembershipVerifier },
  capability: Capability,
): Promise<AuthorizedContext | Response> {
  let identity: AuthResult<VerifiedIdentity>;
  try {
    identity = await deps.authenticator(request);
  } catch {
    return authFailure('AUTH_INVALID', 'Authentication failed');
  }
  if (!identity.ok) {
    return authFailure(identity.code, identity.message);
  }

  const authorized = await authorizeTenant(identity.value, {
    registry: deps.tenantRegistry,
    membershipVerifier: deps.membershipVerifier,
  });
  if (!authorized.ok) return authFailure(authorized.code, authorized.message);
  if (!hasCapability(authorized.value, capability)) {
    return authFailure('ROLE_FORBIDDEN', 'You do not have permission to perform this action');
  }
  return authorized.value;
}

export function createAnalyzeHandler(deps: AnalyzeHandlerDeps): AnalyzeHandler {
  const maxTotalBytes = deps.maxTotalBytes ?? DEFAULT_MAX_TOTAL_BYTES;

  return async (request) => {
    if (request.method !== 'POST') {
      return json(405, errorBody('METHOD_NOT_ALLOWED', 'Use POST for this endpoint'), {
        allow: 'POST',
      });
    }

    const auth = await authorizeRequest(request, deps, 'upload_analyze');
    if (auth instanceof Response) return auth;

    const contentType = request.headers.get('content-type') ?? '';
    if (contentType.split(';', 1)[0].trim().toLowerCase() !== 'multipart/form-data') {
      return json(
        415,
        errorBody('UNSUPPORTED_MEDIA_TYPE', 'Use multipart/form-data for CSV uploads'),
      );
    }

    const declaredLength = Number(request.headers.get('content-length') ?? '');
    if (Number.isFinite(declaredLength) && declaredLength > maxTotalBytes) {
      return json(413, errorBody('UPLOAD_TOO_LARGE', 'The combined upload exceeds the size limit'));
    }

    let formData: FormData;
    let bytesRead = 0;
    const body = request.body?.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytesRead += chunk.byteLength;
        if (bytesRead > maxTotalBytes) {
          controller.error(new Error('Upload exceeds byte limit'));
          return;
        }
        controller.enqueue(chunk);
      },
    }), { preventCancel: true });
    try {
      formData = await new Response(body, { headers: { 'content-type': contentType } }).formData();
    } catch {
      if (bytesRead > maxTotalBytes) {
        return json(413, errorBody('UPLOAD_TOO_LARGE', 'The combined upload exceeds the size limit'));
      }
      return json(400, errorBody('INVALID_FORM_DATA', 'The uploaded form could not be parsed'));
    }

    try {
      const options = parseAnalyzeFields(formData);
      const files: UploadFiles = {};

      for (const source of UPLOAD_SOURCES) {
        const value = formData.get(FILE_FIELDS[source]);
        if (value === null) continue;
        if (!isFile(value)) {
          throw new RequestValidationError(`${FILE_FIELDS[source]} must be a file`, [
            { path: FILE_FIELDS[source], message: 'Expected a CSV file' },
          ]);
        }
        const file = value as File;
        if (!file.name.toLowerCase().endsWith('.csv')) {
          throw new RequestValidationError(`${FILE_FIELDS[source]} must be a CSV file`, [
            { path: FILE_FIELDS[source], message: 'File must have a .csv extension' },
          ]);
        }
        if (file.type && !CSV_MEDIA_TYPES.has(file.type.split(';', 1)[0].trim().toLowerCase())) {
          throw new RequestValidationError(`${FILE_FIELDS[source]} must be a CSV file`, [
            { path: FILE_FIELDS[source], message: 'Invalid file type. Expected text/csv.' },
          ]);
        }
        files[source] = file;
      }

      const missing = REQUIRED_FILE_SOURCES.filter((source) => !files[source]);
      if (missing.length > 0) {
        throw new RequestValidationError(
          `Missing required file${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`,
          missing.map((source: SourceName) => ({
            path: FILE_FIELDS[source],
            message: `Upload the ${source} CSV`,
          })),
        );
      }

      const totalBytes = Object.values(files).reduce((total, file) => total + (file?.size ?? 0), 0);
      if (totalBytes > maxTotalBytes) {
        throw new ApiError(413, 'UPLOAD_TOO_LARGE', 'The combined upload exceeds the size limit');
      }

      const { stored } = await deps.service.analyzeUpload({
        tenantId: auth.tenantId,
        sellerId: auth.sellerId,
        options,
        files,
      });

      return json(
        201,
        { data: toPublicAnalysisRun(stored) },
        {
          'x-analysis-quality': stored.result.analysis_quality,
        },
      );
    } catch (error) {
      if (error instanceof RequestValidationError) {
        return json(400, errorBody('VALIDATION_ERROR', error.message, error.issues));
      }
      if (error instanceof IngestionError) {
        return json(
          ingestionStatus(error.code),
          errorBody(error.code, error.message, error.details),
        );
      }
      if (error instanceof ApiError) {
        return json(error.status, errorBody(error.code, error.message, error.details));
      }
      return json(500, errorBody('INTERNAL_ERROR', 'The analysis could not be completed'));
    }
  };
}

export function createHealthHandler(): (request: Request) => Response {
  return (request) => {
    if (request.method !== 'GET') {
      return json(405, errorBody('METHOD_NOT_ALLOWED', 'Use GET for this endpoint'), {
        allow: 'GET',
      });
    }
    return json(200, { status: 'ok' });
  };
}

export interface AccessHandlerDeps {
  authenticator: Authenticator;
  tenantRegistry: TenantRegistry;
  membershipVerifier: MembershipVerifier;
}

/**
 * Returns the minimal, non-technical access summary used by the workspace gate.
 * It verifies the same server-side tenant authorization as the data endpoints.
 */
export function createAccessHandler(deps: AccessHandlerDeps): (request: Request) => Promise<Response> {
  return async (request) => {
    if (request.method !== 'GET') {
      return json(405, errorBody('METHOD_NOT_ALLOWED', 'Use GET for this endpoint'), {
        allow: 'GET',
      });
    }

    const auth = await authorizeRequest(request, deps, 'read');
    if (auth instanceof Response) return auth;

    return json(200, {
      data: {
        display_name: auth.displayName ?? 'Your workspace',
        capabilities: auth.capabilities,
      },
    });
  };
}

export interface ReadHandlerDeps {
  authenticator: Authenticator;
  repository: AnalysisRepository;
  tenantRegistry: TenantRegistry;
  membershipVerifier: MembershipVerifier;
}

export type GetAnalysisHandler = (request: Request, runId: string) => Promise<Response>;
export type ListAnalysesHandler = (request: Request) => Promise<Response>;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createGetAnalysisHandler(deps: ReadHandlerDeps): GetAnalysisHandler {
  return async (request, runId) => {
    if (request.method !== 'GET') {
      return json(405, errorBody('METHOD_NOT_ALLOWED', 'Use GET for this endpoint'), {
        allow: 'GET',
      });
    }

    const auth = await authorizeRequest(request, deps, 'read');
    if (auth instanceof Response) return auth;

    if (!UUID_PATTERN.test(runId)) {
      return json(404, errorBody('ANALYSIS_NOT_FOUND', 'Analysis run not found'));
    }

    try {
      const stored = await deps.repository.findById(auth.tenantId, runId);
      if (!stored) {
        return json(404, errorBody('ANALYSIS_NOT_FOUND', 'Analysis run not found'));
      }
      return json(
        200,
        { data: toPublicAnalysisRun(stored) },
        { 'x-analysis-quality': stored.result.analysis_quality },
      );
    } catch {
      return json(500, errorBody('INTERNAL_ERROR', 'The analysis could not be read'));
    }
  };
}

export function createListAnalysesHandler(deps: ReadHandlerDeps): ListAnalysesHandler {
  return async (request) => {
    if (request.method !== 'GET') {
      return json(405, errorBody('METHOD_NOT_ALLOWED', 'Use GET for this endpoint'), {
        allow: 'GET',
      });
    }

    const auth = await authorizeRequest(request, deps, 'read');
    if (auth instanceof Response) return auth;

    const url = new URL(request.url);
    const limit = Math.min(Math.max(Number(url.searchParams.get('limit') ?? '20'), 1), 100);
    const cursor = url.searchParams.get('cursor') ?? undefined;

    try {
      const runs = await deps.repository.listSummaries(auth.tenantId);
      const startIndex = cursor ? runs.findIndex((r) => r.run_id === cursor) + 1 : 0;
      const page = runs.slice(startIndex, startIndex + limit);
      const nextCursor = page.length === limit && startIndex + limit < runs.length ? page[page.length - 1].run_id : undefined;
      return json(200, { data: page.map(toPublicAnalysisSummary), next_cursor: nextCursor, count: runs.length });
    } catch {
      return json(500, errorBody('INTERNAL_ERROR', 'Analyses could not be listed'));
    }
  };
}
