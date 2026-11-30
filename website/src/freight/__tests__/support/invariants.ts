import { expect } from 'vitest';
import type { FreightDiagnostic, FreightFileKey, FreightFinding, FreightInputFiles } from '../../index';

export function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== 'object' || value instanceof Uint8Array) return value;
  if (Object.isFrozen(value)) return value;
  for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  return Object.freeze(value);
}

export function assertExactKeys(actual: object, expected: readonly string[]): void {
  expect([...Object.keys(actual)].sort()).toEqual([...expected].sort());
}

export function expectPaisa(
  actual: string | null | undefined,
  expected: string | null,
): void {
  expect(actual).toBe(expected);
}

export type DiagnosticExpectation = Partial<FreightDiagnostic> &
  Pick<FreightDiagnostic, 'code'>;

export function expectDiagnostic(
  diagnostics: readonly FreightDiagnostic[],
  expected: DiagnosticExpectation,
): void {
  const entries = Object.entries(expected) as Array<[keyof FreightDiagnostic, unknown]>;
  const matches = diagnostics.filter((diagnostic) =>
    entries.every(([key, value]) => {
      const actual = diagnostic[key];
      return typeof value === 'object' && value !== null
        ? JSON.stringify(actual) === JSON.stringify(value)
        : actual === value;
    }),
  );
  expect(matches, `exactly one diagnostic matching ${JSON.stringify(expected)}`).toHaveLength(1);
  expect(matches[0]).toEqual(expect.objectContaining(expected));
}

export function expectFindingsInOrder(
  findings: readonly FreightFinding[],
  expected: readonly (readonly [string, string, string])[],
): void {
  expect(findings.map((finding) => [finding.ruleId, finding.jobId, finding.entityId])).toEqual(
    expected.map((entry) => [...entry]),
  );
}

export function snapshotFiles(files: FreightInputFiles): FreightInputFiles {
  return {
    jobs: files.jobs === null ? null : new Uint8Array(files.jobs),
    customerTransactions:
      files.customerTransactions === null ? null : new Uint8Array(files.customerTransactions),
    supplierTransactions:
      files.supplierTransactions === null ? null : new Uint8Array(files.supplierTransactions),
  };
}

function bytesOrNull(bytes: Uint8Array | null): number[] | null {
  return bytes === null ? null : Array.from(bytes);
}

export function expectFilesUnchanged(files: FreightInputFiles, snapshot: FreightInputFiles): void {
  const keys: readonly FreightFileKey[] = ['jobs', 'customerTransactions', 'supplierTransactions'];
  for (const key of keys) {
    expect(bytesOrNull(files[key]), `${key} bytes changed`).toEqual(bytesOrNull(snapshot[key]));
  }
}
