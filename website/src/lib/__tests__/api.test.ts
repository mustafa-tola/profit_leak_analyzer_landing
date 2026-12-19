import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiErrorMessage, ApiRequestError, getWorkspaceAccess, listAnalyses, uploadAnalysis } from '../api';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('apiErrorMessage', () => {
  it('maps access/config errors to plain human messages', () => {
    expect(apiErrorMessage(new ApiRequestError('x', { status: 400, code: 'ORG_REQUIRED' }))).toBe(
      'Choose an organization to continue.',
    );
    expect(apiErrorMessage(new ApiRequestError('x', { status: 403, code: 'TENANT_NOT_PROVISIONED' }))).toBe(
      'This organization is not set up for Marginovia. Ask an administrator to enable it.',
    );
    expect(apiErrorMessage(new ApiRequestError('x', { status: 403, code: 'TENANT_DISABLED' }))).toBe(
      'This organization is currently disabled. Contact your administrator.',
    );
    expect(apiErrorMessage(new ApiRequestError('x', { status: 403, code: 'ROLE_FORBIDDEN' }))).toBe(
      'You do not have permission to use this workspace. Contact your administrator.',
    );
    expect(apiErrorMessage(new ApiRequestError('x', { status: 503, code: 'MEMBERSHIP_VERIFICATION_FAILED' }))).toBe(
      "We can't confirm workspace access right now. Please try again shortly.",
    );
    expect(apiErrorMessage(new ApiRequestError('x', { status: 503, code: 'TENANT_CONFIG_INVALID' }))).toBe(
      "We can't confirm workspace access right now. Please try again shortly.",
    );
  });

  it('treats auth/session errors as sign-in again, not access denial', () => {
    expect(apiErrorMessage(new ApiRequestError('x', { status: 401, code: 'AUTH_REQUIRED' }))).toBe(
      'Your session has expired. Please sign in again.',
    );
    expect(apiErrorMessage(new ApiRequestError('x', { status: 401, code: 'AUTH_INVALID' }))).toBe(
      'Your session has expired. Please sign in again.',
    );
  });

  it('keeps aborts neutral', () => {
    expect(apiErrorMessage(new DOMException('aborted', 'AbortError'))).toBe('The request was cancelled.');
  });
});

describe('api request behavior', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('retries safe GET requests on 5xx and then succeeds', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(503, { error: { code: 'TEMP', message: 'nope' } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: [] }));
    vi.stubGlobal('fetch', fetchMock);

    const promise = listAnalyses('token');
    await vi.runAllTimersAsync();
    await expect(promise).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ headers: expect.any(Headers) });
  });

  it('does not retry POST requests', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(503, { error: { code: 'TEMP', message: 'nope' } }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(uploadAnalysis('token', new FormData())).rejects.toMatchObject({
      status: 503,
      code: 'TEMP',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('honors abort signals', async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    const promise = getWorkspaceAccess('token', controller.signal);
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });
});