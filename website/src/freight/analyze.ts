import {
  CUSTOMER_HEADER,
  DEFAULT_RULE_VERSION,
  DEFAULT_SCHEMA_VERSION,
  FILE_NAMES,
  FILE_ORDER,
  JOB_HEADER,
  SUPPLIER_HEADER,
} from './constants';
import {
  applyCutoff,
  countRows,
  quarantineUnknownJobs,
  suppressExactDuplicates,
} from './cutoffDuplicates';
import { loadCsvFile } from './csv';
import { isValidIsoDate } from './date';
import { buildFreightFingerprint } from './fingerprint';
import { buildFreightFindings } from './findings';
import {
  createDiagnostic,
  cutoffDiagnostic,
  finalizeDiagnostics,
  type DiagnosticGroup,
  type OrderedDiagnostic,
} from './diagnostics';
import { applyIdentityChecks, TaintTracker } from './identity';
import { buildMetrics } from './metrics';
import { parseJobs, type ParsedJob } from './parseJobs';
import { matchPayments } from './payments';
import { parseTransactions, type ParsedTransaction } from './parseTransactions';
import { buildFreightProvenance } from './provenance';
import { buildInvoiceBalances } from './settlement';
import { trimField } from './text';
import type {
  AnalyzeFreightInput,
  FreightAnalysisOutcome,
  FreightBlockedResult,
  FreightFileKey,
  FreightInputFiles,
} from './types';

function blocked(diagnostics: readonly OrderedDiagnostic[]): FreightBlockedResult {
  return { status: 'BLOCKED', diagnostics: finalizeDiagnostics(diagnostics) };
}

function groupForFile(fileKey: FreightFileKey): DiagnosticGroup {
  if (fileKey === 'jobs') return 'otherJob';
  if (fileKey === 'customerTransactions') return 'customer';
  return 'supplier';
}

function primaryKeyDiagnostics(
  jobsRows: readonly string[][],
  customerRows: readonly string[][],
  supplierRows: readonly string[][],
): OrderedDiagnostic[] {
  const diagnostics: OrderedDiagnostic[] = [];

  const seenJobIds = new Map<string, number>();
  for (let rowIndex = 1; rowIndex < jobsRows.length; rowIndex += 1) {
    const sourceRow = rowIndex + 1;
    const jobId = trimField(jobsRows[rowIndex][JOB_HEADER.indexOf('job_id')] ?? '');
    if (jobId.length === 0) {
      diagnostics.push(
        createDiagnostic({
          code: 'MISSING_PRIMARY_KEY',
          file: 'jobs.csv',
          sourceRow,
          field: 'job_id',
          message: 'Job ID is blank, so the snapshot cannot be processed.',
          affectedReferences: [],
          group: 'otherJob',
        }),
      );
      continue;
    }
    const firstRow = seenJobIds.get(jobId);
    if (firstRow !== undefined) {
      diagnostics.push(
        createDiagnostic({
          code: 'DUPLICATE_JOB_ID',
          file: 'jobs.csv',
          sourceRow,
          jobId,
          field: 'job_id',
          message: `Job ID appears more than once in the snapshot; first seen on source row ${firstRow}.`,
          affectedReferences: [jobId],
          group: 'otherJob',
        }),
      );
    } else {
      seenJobIds.set(jobId, sourceRow);
    }
  }

  const transactionFiles: ReadonlyArray<{
    key: 'customerTransactions' | 'supplierTransactions';
    rows: readonly string[][];
    header: readonly string[];
  }> = [
    { key: 'customerTransactions', rows: customerRows, header: CUSTOMER_HEADER },
    { key: 'supplierTransactions', rows: supplierRows, header: SUPPLIER_HEADER },
  ];

  for (const transactionFile of transactionFiles) {
    for (let rowIndex = 1; rowIndex < transactionFile.rows.length; rowIndex += 1) {
      const sourceRow = rowIndex + 1;
      const recordId = trimField(
        transactionFile.rows[rowIndex][transactionFile.header.indexOf('record_id')] ?? '',
      );
      if (recordId.length > 0) continue;
      diagnostics.push(
        createDiagnostic({
          code: 'MISSING_PRIMARY_KEY',
          file: FILE_NAMES[transactionFile.key],
          sourceRow,
          field: 'record_id',
          message: 'Record ID is blank, so the snapshot cannot be processed.',
          affectedReferences: [],
          group: groupForFile(transactionFile.key),
        }),
      );
    }
  }

  return diagnostics;
}

function collectAllDiagnostics(
  jobs: readonly ParsedJob[],
  transactions: readonly ParsedTransaction[],
  paymentDiagnostics: readonly OrderedDiagnostic[],
  unknownDueDiagnostics: readonly OrderedDiagnostic[],
  metricDiagnostics: readonly OrderedDiagnostic[],
): OrderedDiagnostic[] {
  const all: OrderedDiagnostic[] = [];
  for (const job of jobs) all.push(...job.diagnostics);
  for (const transaction of transactions) all.push(...transaction.diagnostics);
  all.push(...paymentDiagnostics);
  all.push(...unknownDueDiagnostics);
  all.push(...metricDiagnostics);
  return all;
}

export function analyzeFreight(input: AnalyzeFreightInput): FreightAnalysisOutcome {
  if (!isValidIsoDate(input.cutoff)) return blocked([cutoffDiagnostic(input.cutoff)]);

  const schemaVersion = input.schemaVersion ?? DEFAULT_SCHEMA_VERSION;
  const ruleVersion = input.ruleVersion ?? DEFAULT_RULE_VERSION;

  const rowsByFile: Record<FreightFileKey, string[][]> = {
    jobs: [],
    customerTransactions: [],
    supplierTransactions: [],
  };
  const files: FreightInputFiles = input.files;

  for (const fileKey of FILE_ORDER) {
    const loaded = loadCsvFile(fileKey, files[fileKey]);
    if (!loaded.ok) return blocked(loaded.diagnostics);
    rowsByFile[fileKey] = loaded.rows;
  }

  const fingerprint = buildFreightFingerprint({
    rowsByFile,
    schemaVersion,
    ruleVersion,
    cutoff: input.cutoff,
  });

  const primaryDiagnostics = primaryKeyDiagnostics(
    rowsByFile.jobs,
    rowsByFile.customerTransactions,
    rowsByFile.supplierTransactions,
  );
  if (primaryDiagnostics.length > 0) return blocked(primaryDiagnostics);

  const jobs = parseJobs(rowsByFile.jobs);
  const transactions = [
    ...parseTransactions('customer', rowsByFile.customerTransactions),
    ...parseTransactions('supplier', rowsByFile.supplierTransactions),
  ];

  const taint = new TaintTracker();
  for (const transaction of transactions) {
    if (transaction.disposition === 'rejected') taint.taint(transaction);
  }

  applyCutoff(input.cutoff, jobs, transactions);
  const acceptedJobs = jobs.filter((job) => job.disposition === 'accepted');
  const jobsById = new Map(acceptedJobs.map((job) => [job.jobId, job]));

  quarantineUnknownJobs(transactions, jobsById, taint);
  suppressExactDuplicates(transactions, taint);
  applyIdentityChecks(transactions, jobsById, taint);

  const paymentResult = matchPayments(transactions, input.cutoff, taint);
  const invoiceBalances = buildInvoiceBalances(paymentResult.settlements);
  const metrics = buildMetrics(acceptedJobs, paymentResult.settlements, taint);

  const diagnostics = finalizeDiagnostics(
    collectAllDiagnostics(
      jobs,
      transactions,
      paymentResult.excessDiagnostics,
      paymentResult.unknownDueDiagnostics,
      metrics.diagnostics,
    ),
  );

  const findings = buildFreightFindings({
    jobs,
    transactions,
    settlements: paymentResult.settlements,
    jobResults: metrics.jobs,
    taint,
  });
  const provenance = buildFreightProvenance({
    jobs,
    fingerprint,
    schemaVersion,
    ruleVersion,
    cutoff: input.cutoff,
  });

  const rowCounts = countRows(
    jobs,
    transactions.filter((transaction) => transaction.kind === 'customer'),
    transactions.filter((transaction) => transaction.kind === 'supplier'),
  );
  const hasQuarantine = [rowCounts.jobs, rowCounts.customerTransactions, rowCounts.supplierTransactions].some(
    (counts) => counts.rejected > 0,
  );
  const hasUnreliableJob = metrics.jobs.some((job) =>
    Object.values(job.reliability).some((value) => value !== 'RELIABLE'),
  );
  const hasUnknownDue = paymentResult.settlements.some(
    (settlement) => settlement.status === 'UNKNOWN_DUE_DATE',
  );
  const status =
    hasQuarantine || taint.unattributable || hasUnreliableJob || hasUnknownDue
      ? 'PARTIAL_DATA'
      : 'COMPLETE';

  return {
    status,
    cutoff: input.cutoff,
    schemaVersion,
    ruleVersion,
    rowCounts,
    dashboard: {
      ...metrics.dashboard,
      findingCount: findings.length,
      diagnosticCount: diagnostics.length,
    },
    jobs: metrics.jobs,
    invoiceBalances,
    diagnostics,
    findings,
    fingerprint,
    ...provenance,
  };
}
