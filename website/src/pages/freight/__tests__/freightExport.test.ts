import { describe, expect, it } from 'vitest';
import { analyzeFreight, buildFreightExports } from '../../../freight/index';
import jobsCsv from '../../../freight/fixtures/sample/jobs.csv?raw';
import customerCsv from '../../../freight/fixtures/sample/customer_transactions.csv?raw';
import supplierCsv from '../../../freight/fixtures/sample/supplier_transactions.csv?raw';
import { encodeFreightCsv } from '../freightDownload';

describe('freight exports', () => {
  it('writes the first export as UTF-8 without a byte-order mark', () => {
    const outcome = analyzeFreight({
      cutoff: '2026-11-29',
      files: {
        jobs: new TextEncoder().encode(jobsCsv),
        customerTransactions: new TextEncoder().encode(customerCsv),
        supplierTransactions: new TextEncoder().encode(supplierCsv),
      },
    });
    if (outcome.status === 'BLOCKED') throw new Error('Sample analysis was blocked');
    const sampleResult = outcome;
    const [first] = buildFreightExports(sampleResult);
    expect(first.csv.startsWith('export,')).toBe(true);
    expect(first.csv.startsWith('\uFEFF')).toBe(false);
    expect(first.csv).toContain('\r\n');
    const bytes = encodeFreightCsv(first.csv);
    expect([...bytes.slice(0, 3)]).toEqual([0x65, 0x78, 0x70]); // e,x,p
  });
});
