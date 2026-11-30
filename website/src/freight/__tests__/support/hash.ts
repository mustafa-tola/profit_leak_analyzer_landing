import type { FreightFileKey } from '../../index';

const OFFSET = 0xcbf29ce484222325n;
const PRIME = 0x100000001b3n;
const MASK = (1n << 64n) - 1n;
const encoder = new TextEncoder();

const FILE_NAMES: Readonly<Record<FreightFileKey, string>> = {
  jobs: 'jobs.csv',
  customerTransactions: 'customer_transactions.csv',
  supplierTransactions: 'supplier_transactions.csv',
};

const FILE_ORDER: readonly FreightFileKey[] = [
  'jobs',
  'customerTransactions',
  'supplierTransactions',
];

export function independentFnv1a64Hex(value: string): string {
  let hash = OFFSET;
  for (const byte of encoder.encode(value)) {
    hash ^= BigInt(byte);
    hash = (hash * PRIME) & MASK;
  }
  return hash.toString(16).padStart(16, '0');
}

export interface IndependentFingerprint {
  value: string;
  sourceDataRowCount: number;
}

export function independentFingerprint(
  rowsByFile: Readonly<Record<FreightFileKey, readonly (readonly string[])[]>>,
  schemaVersion: string,
  ruleVersion: string,
  cutoff: string,
): IndependentFingerprint {
  const sortedRows: string[] = [];
  let sourceDataRowCount = 0;

  for (const key of FILE_ORDER) {
    const fileName = FILE_NAMES[key];
    const rows = rowsByFile[key]
      .slice(1)
      .map((fields) => [fileName, ...fields.map((field) => field.trim())].join('\u001f'));
    rows.sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
    sortedRows.push(...rows);
    sourceDataRowCount += rows.length;
  }

  const preimage = [
    schemaVersion,
    ruleVersion,
    cutoff,
    String(sourceDataRowCount),
    ...sortedRows,
  ].join('\n');
  return {
    value: `fnv1a64:${independentFnv1a64Hex(preimage)}`,
    sourceDataRowCount,
  };
}
