const API_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8787').replace(/\/$/, '');

export interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
}

export interface PublicAnalysisSummary {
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
  counts: Record<string, number>;
  kpis_pkr: Record<string, string>;
  verification: { persisted_counts_match: boolean };
}

export interface PublicAnalysisRun extends PublicAnalysisSummary {
  rules: Array<{ courier: string; settlement_days: number }>;
  coverage: Array<{
    courier: string;
    covered_through: string;
    source: 'evidenced' | 'user_declaration';
    declared_by: string;
    declared_at: string;
  }>;
  source_files: Array<{ source: string; filename: string; size_bytes: number; row_count: number }>;
  result: Record<string, unknown>;
}

export type WorkspaceCapability = 'read' | 'upload_analyze' | 'export';

export interface WorkspaceAccess {
  display_name: string;
  capabilities: WorkspaceCapability[];
}

export class ApiRequestError extends Error {
  status?: number;
  code?: string;
  details?: unknown;

  constructor(message: string, options: { status?: number; code?: string; details?: unknown } = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

export function isApiRequestError(error: unknown): error is ApiRequestError {
  return error instanceof ApiRequestError;
}

/** Human-facing messages never expose internal codes or claim malformed sessions as access denial. */
export function apiErrorMessage(error: unknown): string {
  if (isAbortError(error)) return 'The request was cancelled.';
  if (!isApiRequestError(error)) {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  }

  switch (error.code) {
    case 'ORG_REQUIRED':
      return 'Choose an organization to continue.';
    case 'TENANT_NOT_PROVISIONED':
      return 'This organization is not set up for Marginovia. Ask an administrator to enable it.';
    case 'TENANT_DISABLED':
      return 'This organization is currently disabled. Contact your administrator.';
    case 'ROLE_FORBIDDEN':
      return 'You do not have permission to use this workspace. Contact your administrator.';
    case 'MEMBERSHIP_VERIFICATION_FAILED':
    case 'TENANT_CONFIG_INVALID':
      return "We can't confirm workspace access right now. Please try again shortly.";
    case 'AUTH_REQUIRED':
    case 'AUTH_INVALID':
    case 'ORG_ID_CONFLICT':
      return 'Your session has expired. Please sign in again.';
    default:
      return error.status === 401
        ? 'Your session has expired. Please sign in again.'
        : error.message;
  }
}

const MAX_RETRIES = 3;
const RETRY_BASE_MS = 300;

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The operation was aborted.', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('The operation was aborted.', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function shouldRetryStatus(status: number): boolean {
  return status >= 500;
}

async function request<T>(path: string, token: string | null, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const method = (init.method ?? 'GET').toUpperCase();
  const canRetry = method === 'GET' || method === 'HEAD';

  let lastError: Error | null = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(`${API_URL}${path}`, { ...init, headers });
      const json = (await res.json().catch(() => ({}))) as T & ApiErrorBody;

      if (!res.ok) {
        const message = json.error?.message ?? `Request failed (${res.status})`;
        if (canRetry && shouldRetryStatus(res.status) && attempt < MAX_RETRIES - 1) {
          lastError = new ApiRequestError(message, { status: res.status, code: json.error?.code, details: json.error?.details });
          await sleep(RETRY_BASE_MS * (attempt + 1), init.signal ?? undefined);
          continue;
        }
        throw new ApiRequestError(message, { status: res.status, code: json.error?.code, details: json.error?.details });
      }
      return json;
    } catch (err) {
      if (isAbortError(err)) throw err;
      if (err instanceof ApiRequestError) {
        if (canRetry && shouldRetryStatus(err.status ?? 0) && attempt < MAX_RETRIES - 1) {
          lastError = err;
          await sleep(RETRY_BASE_MS * (attempt + 1), init.signal ?? undefined);
          continue;
        }
        throw err;
      }
      // Network/fetch errors are retryable only for safe methods.
      if (canRetry && attempt < MAX_RETRIES - 1) {
        lastError = err instanceof Error ? err : new Error(String(err));
        await sleep(RETRY_BASE_MS * (attempt + 1), init.signal ?? undefined);
        continue;
      }
      throw err;
    }
  }
  throw lastError ?? new ApiRequestError('Request failed');
}

export async function getWorkspaceAccess(token: string, signal?: AbortSignal): Promise<WorkspaceAccess> {
  const res = await request<{ data: WorkspaceAccess }>('/api/access', token, { signal });
  return res.data;
}

export async function listAnalyses(token: string, signal?: AbortSignal): Promise<PublicAnalysisSummary[]> {
  const res = await request<{ data: PublicAnalysisSummary[] }>('/api/analyses', token, { signal });
  return res.data ?? [];
}

export async function getAnalysis(token: string, runId: string, signal?: AbortSignal): Promise<PublicAnalysisRun> {
  const res = await request<{ data: PublicAnalysisRun }>(`/api/analyses/${encodeURIComponent(runId)}`, token, { signal });
  return res.data;
}

export async function uploadAnalysis(token: string, form: FormData, signal?: AbortSignal): Promise<PublicAnalysisRun> {
  const res = await request<{ data: PublicAnalysisRun }>('/api/analyses', token, {
    method: 'POST',
    body: form,
    signal,
  });
  return res.data;
}

export function apiUrl(): string {
  return API_URL;
}
