import { describe, expect, it } from 'vitest';
import type {
  FreightBlockedResult,
  FreightInputFiles,
  FreightRunResult,
  RunStatus,
} from '../../../freight/index';
import {
  createInitialFreightState,
  freightReducer,
  type FreightInputNames,
} from '../freightState';

function makeResult(status: RunStatus = 'COMPLETE'): FreightRunResult {
  return {
    status,
    cutoff: '2026-11-29',
    jobs: [],
    invoiceBalances: [],
    diagnostics: [],
    findings: [],
    dashboard: {},
    rowCounts: {},
  } as unknown as FreightRunResult;
}

function makeBlocked(): FreightBlockedResult {
  return { status: 'BLOCKED', diagnostics: [] };
}

function makeFiles(): FreightInputFiles {
  return {
    jobs: new Uint8Array([1]),
    customerTransactions: new Uint8Array([2]),
    supplierTransactions: new Uint8Array([3]),
  };
}

const SAMPLE_NAMES: FreightInputNames = {
  jobs: 'jobs.csv',
  customerTransactions: 'customer_transactions.csv',
  supplierTransactions: 'supplier_transactions.csv',
};

describe('freightReducer', () => {
  it('starts with an empty analysis and the default cutoff', () => {
    const state = createInitialFreightState();
    expect(state.cutoff).toBe('2026-11-29');
    expect(state.lastValidResult).toBeNull();
    expect(state.blocked).toBeNull();
    expect(state.loading).toBe(false);
    expect(state.files).toEqual({ jobs: null, customerTransactions: null, supplierTransactions: null });
    expect(state.tabs).toBe('review');
    expect(state.resetToken).toBe(0);
    expect(state.notice).toBeNull();
  });

  it('updates the cutoff and clears previous analysis state', () => {
    const start = { ...createInitialFreightState(), lastValidResult: makeResult(), blocked: makeBlocked() };
    const next = freightReducer(start, { type: 'SET_CUTOFF', cutoff: '2026-11-28' });
    expect(next.cutoff).toBe('2026-11-28');
    expect(next.lastValidResult).toBeNull();
    expect(next.blocked).toBeNull();
    expect(next.notice).not.toBeNull();
  });

  it('loads all three sample files together', () => {
    const files = makeFiles();
    const next = freightReducer(createInitialFreightState(), {
      type: 'LOAD_SAMPLE',
      files,
      inputNames: SAMPLE_NAMES,
      cutoff: '2026-11-29',
    });
    expect(next.files).toBe(files);
    expect(next.inputNames).toEqual(SAMPLE_NAMES);
    expect(next.source).toBe('sample');
    expect(next.lastValidResult).toBeNull();
    expect(next.notice).not.toBeNull();
  });

  it('sets each uploaded file independently', () => {
    const first = freightReducer(createInitialFreightState(), {
      type: 'SET_FILE',
      key: 'jobs',
      bytes: new Uint8Array([9]),
      name: 'my-jobs.csv',
    });
    const second = freightReducer(first, {
      type: 'SET_FILE',
      key: 'customerTransactions',
      bytes: new Uint8Array([8]),
      name: 'my-customers.csv',
    });
    expect(second.files.jobs).toBe(first.files.jobs);
    expect(second.files.customerTransactions).not.toBeNull();
    expect(second.files.supplierTransactions).toBeNull();
    expect(second.inputNames.jobs).toBe('my-jobs.csv');
  });

  it('stores a complete result and clears a blocked state', () => {
    const result = makeResult('COMPLETE');
    const start = { ...createInitialFreightState(), blocked: makeBlocked(), loading: true };
    const next = freightReducer(start, { type: 'ANALYSIS_FINISHED', outcome: result });
    expect(next.lastValidResult).toBe(result);
    expect(next.blocked).toBeNull();
    expect(next.loading).toBe(false);
  });

  it('stores a partial-data result as a valid result', () => {
    const result = makeResult('PARTIAL_DATA');
    const next = freightReducer(createInitialFreightState(), {
      type: 'ANALYSIS_FINISHED',
      outcome: result,
    });
    expect(next.lastValidResult).toBe(result);
    expect(next.blocked).toBeNull();
  });

  it('keeps the previous valid result byte-identical when blocked', () => {
    const result = makeResult();
    const start = { ...createInitialFreightState(), lastValidResult: result, loading: true };
    const blocked = makeBlocked();
    const next = freightReducer(start, { type: 'ANALYSIS_FINISHED', outcome: blocked });
    expect(next.lastValidResult).toBe(result);
    expect(next.blocked).toBe(blocked);
    expect(next.loading).toBe(false);
  });

  it('leaves the result null when a blocked run has no previous result', () => {
    const next = freightReducer(createInitialFreightState(), {
      type: 'ANALYSIS_FINISHED',
      outcome: makeBlocked(),
    });
    expect(next.lastValidResult).toBeNull();
    expect(next.blocked).not.toBeNull();
  });

  it('resets inputs, filters and state while incrementing the reset token', () => {
    const start = {
      ...createInitialFreightState(),
      files: makeFiles(),
      inputNames: SAMPLE_NAMES,
      source: 'sample' as const,
      lastValidResult: makeResult(),
      blocked: makeBlocked(),
      selectedJobId: 'FF-001',
      jobQuery: 'FF',
      tabs: 'checks' as const,
      notice: 'freight.state.notices.cutoffChanged' as const,
      resetToken: 4,
    };
    const next = freightReducer(start, { type: 'RESET' });
    expect(next.files.jobs).toBeNull();
    expect(next.inputNames.jobs).toBe('');
    expect(next.source).toBeNull();
    expect(next.cutoff).toBe('2026-11-29');
    expect(next.lastValidResult).toBeNull();
    expect(next.blocked).toBeNull();
    expect(next.selectedJobId).toBeNull();
    expect(next.jobQuery).toBe('');
    expect(next.tabs).toBe('review');
    expect(next.notice).toBeNull();
    expect(next.resetToken).toBe(5);
  });

  it('applies job filters without mutating the result', () => {
    const result = makeResult();
    const start = { ...createInitialFreightState(), lastValidResult: result };
    const afterQuery = freightReducer(start, { type: 'SET_JOB_QUERY', value: 'FF-00' });
    const afterStatus = freightReducer(afterQuery, { type: 'SET_JOB_STATUS', value: 'OPEN' });
    const next = freightReducer(afterStatus, { type: 'SET_JOB_SORT', value: 'margin' });
    expect(next.jobQuery).toBe('FF-00');
    expect(next.jobStatus).toBe('OPEN');
    expect(next.jobSort).toBe('margin');
    expect(next.lastValidResult).toBe(result);
    expect(result.jobs).toHaveLength(0);
  });

  it('keeps finding and diagnostic filter actions pure', () => {
    const result = makeResult();
    const start = { ...createInitialFreightState(), lastValidResult: result };
    const afterQuery = freightReducer(start, { type: 'SET_FINDING_QUERY', value: 'CI-001' });
    const afterCategory = freightReducer(afterQuery, {
      type: 'SET_FINDING_CATEGORY',
      value: 'UNDERBILLING',
    });
    const afterStatusFilter = freightReducer(afterCategory, {
      type: 'SET_FINDING_STATUS',
      value: 'CANDIDATE',
    });
    const afterSeverity = freightReducer(afterStatusFilter, {
      type: 'SET_DIAGNOSTIC_SEVERITY',
      value: 'WARNING',
    });
    const next = freightReducer(afterSeverity, { type: 'SET_TAB', tab: 'checks' });
    expect(next.findingQuery).toBe('CI-001');
    expect(next.findingCategory).toBe('UNDERBILLING');
    expect(next.findingStatus).toBe('CANDIDATE');
    expect(next.diagnosticSeverity).toBe('WARNING');
    expect(next.tabs).toBe('checks');
    expect(next.lastValidResult).toBe(result);
    expect(next.lastValidResult?.findings).toBe(result.findings);
  });

  it('changes sort settings without changing result identity', () => {
    const result = makeResult();
    const start = { ...createInitialFreightState(), lastValidResult: result };
    const next = freightReducer(
      freightReducer(start, { type: 'SET_JOB_SORT', value: 'variance' }),
      { type: 'SET_FINDING_SORT', value: 'severity' },
    );
    expect(next.jobSort).toBe('variance');
    expect(next.findingSort).toBe('severity');
    expect(next.lastValidResult).toBe(result);
  });
});
