import { describe, expect, it } from 'vitest';
import { analyzeFreight, type FreightBlockedResult } from '../index';
import { analyzeSample, readFixtureBytes, SAMPLE_CUTOFF } from './support/fixtures';
import { buildDataRows, csvBytes, largeButFewRowsBytes, rowsFromBytes } from './support/csv';

function blocked(outcome: ReturnType<typeof analyzeSample>): FreightBlockedResult {
  if (outcome.status !== 'BLOCKED') throw new Error('expected BLOCKED outcome');
  return outcome;
}

function expectLimit(
  outcome: ReturnType<typeof analyzeSample>,
  message = 'The file exceeds the 1 MiB size limit.',
): void {
  expect(blocked(outcome).diagnostics).toEqual([
    {
      code: 'FILE_LIMIT_EXCEEDED',
      severity: 'BLOCK',
      file: 'jobs.csv',
      sourceRow: null,
      field: null,
      message,
      affectedReferences: [],
    },
  ]);
}

describe('file and row limits', () => {
  it('blocks a jobs file of 1,048,577 bytes', () => {
    expectLimit(analyzeSample({ files: { jobs: new Uint8Array(1048577) } }));
  });

  it('blocks 1,001 unique job data rows below 1 MiB', () => {
    const template = rowsFromBytes(readFixtureBytes('jobs.csv'))[1];
    const dataRows = Array.from({ length: 1001 }, (_, index) => {
      const id = `FF-L${String(index).padStart(4, '0')}`;
      return [id, `C${index}`, ...template.slice(2)];
    });
    const bytes = csvBytes(buildDataRows('jobs', dataRows));
    expect(bytes.byteLength).toBeLessThan(1024 * 1024);
    expectLimit(
      analyzeSample({ files: { jobs: bytes } }),
      'The file exceeds the 1,000 data row limit.',
    );
  });

  it('blocks a large-but-few-rows file on byte size, not row count', () => {
    const bytes = largeButFewRowsBytes();
    expect(bytes.byteLength).toBeGreaterThan(1024 * 1024);
    expect(rowsFromBytes(bytes)).toHaveLength(2);
    expectLimit(
      analyzeFreight({
        cutoff: SAMPLE_CUTOFF,
        files: {
          jobs: bytes,
          customerTransactions: readFixtureBytes('customer_transactions.csv'),
          supplierTransactions: readFixtureBytes('supplier_transactions.csv'),
        },
      }),
    );
  });
});
