import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  analyzeFreight,
  type AnalyzeFreightInput,
  type FreightAnalysisOutcome,
  type FreightDiagnostic,
  type FreightFileName,
  type FreightFinding,
  type FreightFingerprint,
  type FreightInputFiles,
  type FreightInvoiceBalance,
  type FreightJobResult,
  type FreightRowCountsByFile,
  type FreightDashboard,
  type RunStatus,
} from '../../index';

export const SAMPLE_CUTOFF = '2026-11-29';

export type SampleFileName = FreightFileName | 'expected-output.json';

export interface ExpectedManifest {
  fixtureId: string;
  cutoff: string;
  schemaVersion: string;
  ruleVersion: string;
  status: RunStatus;
  fingerprint: FreightFingerprint;
  rowCounts: FreightRowCountsByFile;
  dashboard: FreightDashboard;
  jobs: FreightJobResult[];
  invoiceBalances: FreightInvoiceBalance[];
  findings: FreightFinding[];
  diagnostics: FreightDiagnostic[];
}

export interface AnalyzeSampleOverrides {
  cutoff?: string;
  schemaVersion?: string;
  ruleVersion?: string;
  files?: Partial<FreightInputFiles>;
}

function fixtureUrl(fileName: SampleFileName): URL {
  return new URL(`../../fixtures/sample/${fileName}`, import.meta.url);
}

export function readFixtureBytes(fileName: SampleFileName): Uint8Array {
  const path = fileURLToPath(fixtureUrl(fileName));
  return new Uint8Array(readFileSync(path));
}

export function sampleFiles(): FreightInputFiles {
  return {
    jobs: readFixtureBytes('jobs.csv'),
    customerTransactions: readFixtureBytes('customer_transactions.csv'),
    supplierTransactions: readFixtureBytes('supplier_transactions.csv'),
  };
}

function copyBytes(bytes: Uint8Array | null): Uint8Array | null {
  return bytes === null ? null : new Uint8Array(bytes);
}

export function cloneFiles(files: FreightInputFiles = sampleFiles()): FreightInputFiles {
  return {
    jobs: copyBytes(files.jobs),
    customerTransactions: copyBytes(files.customerTransactions),
    supplierTransactions: copyBytes(files.supplierTransactions),
  };
}

export function readExpectedManifest(): ExpectedManifest {
  const text = new TextDecoder().decode(readFixtureBytes('expected-output.json'));
  return JSON.parse(text) as ExpectedManifest;
}

export function analyzeSample(overrides: AnalyzeSampleOverrides = {}): FreightAnalysisOutcome {
  const base = sampleFiles();
  const files: FreightInputFiles = {
    jobs: overrides.files?.jobs === undefined ? base.jobs : copyBytes(overrides.files.jobs),
    customerTransactions:
      overrides.files?.customerTransactions === undefined
        ? base.customerTransactions
        : copyBytes(overrides.files.customerTransactions),
    supplierTransactions:
      overrides.files?.supplierTransactions === undefined
        ? base.supplierTransactions
        : copyBytes(overrides.files.supplierTransactions),
  };
  const input: AnalyzeFreightInput = {
    cutoff: overrides.cutoff ?? SAMPLE_CUTOFF,
    files,
    ...(overrides.schemaVersion === undefined ? {} : { schemaVersion: overrides.schemaVersion }),
    ...(overrides.ruleVersion === undefined ? {} : { ruleVersion: overrides.ruleVersion }),
  };
  return analyzeFreight(input);
}
