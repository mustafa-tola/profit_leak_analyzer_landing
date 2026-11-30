import { FILE_NAMES, FILE_ORDER } from './constants';
import { codeUnitCompare } from './diagnostics';
import { trimField } from './text';
import type { FreightFileKey, FreightFingerprint, IsoDateString } from './types';

const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK_64 = (1n << 64n) - 1n;
const encoder = new TextEncoder();

export function fnv1a64Hex(value: string): string {
  let hash = FNV_OFFSET;
  for (const byte of encoder.encode(value)) {
    hash ^= BigInt(byte);
    hash = (hash * FNV_PRIME) & MASK_64;
  }
  return hash.toString(16).padStart(16, '0');
}

export interface BuildFreightFingerprintInput {
  rowsByFile: Readonly<Record<FreightFileKey, readonly (readonly string[])[]>>;
  schemaVersion: string;
  ruleVersion: string;
  cutoff: IsoDateString;
}

export function buildFreightFingerprint(input: BuildFreightFingerprintInput): FreightFingerprint {
  const sortedRows: string[] = [];
  let sourceDataRowCount = 0;

  for (const fileKey of FILE_ORDER) {
    const fileName = FILE_NAMES[fileKey];
    const rows = input.rowsByFile[fileKey]
      .slice(1)
      .map((fields) => [fileName, ...fields.map((field) => trimField(field))].join('\u001f'));
    rows.sort(codeUnitCompare);
    sortedRows.push(...rows);
    sourceDataRowCount += rows.length;
  }

  const preimage = [
    input.schemaVersion,
    input.ruleVersion,
    input.cutoff,
    String(sourceDataRowCount),
    ...sortedRows,
  ].join('\n');

  return {
    algorithm: 'fnv1a64-over-sorted-canonical-rows-v1',
    value: `fnv1a64:${fnv1a64Hex(preimage)}`,
    sourceDataRowCount,
  };
}

export interface BuildFreightRunIdInput {
  schemaVersion: string;
  ruleVersion: string;
  cutoff: IsoDateString;
  fingerprint: FreightFingerprint;
}

export function buildFreightRunId(input: BuildFreightRunIdInput): string {
  const preimage = [
    input.schemaVersion,
    input.ruleVersion,
    input.cutoff,
    input.fingerprint.value,
  ].join('\u001f');
  return `run:${fnv1a64Hex(preimage)}`;
}
