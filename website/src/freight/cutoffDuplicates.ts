import { transactionLabel } from './constants';
import { compareIsoDate } from './date';
import {
  createDiagnostic,
  duplicateImportDiagnostic,
  futureExcludedDiagnostic,
  type DiagnosticGroup,
} from './diagnostics';
import { quarantine, type TaintTracker } from './identity';
import type { ParsedJob } from './parseJobs';
import type { ParsedTransaction } from './parseTransactions';
import type { FreightRowCounts, FreightRowCountsByFile } from './types';

function groupFor(transaction: ParsedTransaction): DiagnosticGroup {
  return transaction.kind === 'customer' ? 'customer' : 'supplier';
}

function futureReferences(transaction: ParsedTransaction): string[] {
  return transaction.relatedInvoiceRef === null
    ? [transaction.documentRef]
    : [transaction.documentRef, transaction.relatedInvoiceRef];
}

export function applyCutoff(
  cutoff: string,
  jobs: readonly ParsedJob[],
  transactions: readonly ParsedTransaction[],
): void {
  for (const job of jobs) {
    if (job.disposition !== 'accepted') continue;
    if (compareIsoDate(job.jobDate, cutoff) <= 0) continue;
    job.disposition = 'futureExcluded';
    job.diagnostics.push(
      createDiagnostic({
        code: 'FUTURE_EXCLUDED',
        file: 'jobs.csv',
        sourceRow: job.sourceRow,
        jobId: job.jobId,
        field: 'job_date',
        message: 'Job is dated after the analysis cutoff and is excluded from this run.',
        affectedReferences: [job.jobId],
        group: 'otherJob',
      }),
    );
  }

  for (const transaction of transactions) {
    if (transaction.disposition !== 'accepted') continue;
    if (compareIsoDate(transaction.transactionDate, cutoff) <= 0) continue;
    transaction.disposition = 'futureExcluded';
    transaction.diagnostics.push(
      futureExcludedDiagnostic(
        transaction.kind,
        transaction.transactionType,
        transaction.file,
        transaction.sourceRow,
        transaction.recordId,
        futureReferences(transaction),
        groupFor(transaction),
      ),
    );
  }
}

export function quarantineUnknownJobs(
  transactions: readonly ParsedTransaction[],
  jobsById: ReadonlyMap<string, ParsedJob>,
  taint: TaintTracker,
): void {
  for (const transaction of transactions) {
    if (transaction.disposition !== 'accepted') continue;
    if (jobsById.has(transaction.jobId)) continue;

    transaction.disposition = 'rejected';
    transaction.diagnostics.push(
      createDiagnostic({
        code: 'UNKNOWN_JOB',
        file: transaction.file,
        sourceRow: transaction.sourceRow,
        recordId: transaction.recordId,
        field: 'job_id',
        message: `${transactionLabel(transaction.kind, transaction.transactionType)} references a job that is not accepted in this run, so the row is quarantined.`,
        affectedReferences: [transaction.jobId, transaction.documentRef],
        group: groupFor(transaction),
      }),
    );
    taint.markUnattributable();
  }
}

export function suppressExactDuplicates(
  transactions: readonly ParsedTransaction[],
  taint: TaintTracker,
): void {
  const groups = new Map<string, ParsedTransaction[]>();
  for (const transaction of transactions) {
    if (transaction.disposition !== 'accepted') continue;
    const key = `${transaction.file}\u001f${transaction.recordId}`;
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [transaction]);
    else group.push(transaction);
  }

  for (const group of groups.values()) {
    if (group.length < 2) continue;

    const contents = new Set(group.map((transaction) => transaction.normalizedContent));
    if (contents.size > 1) {
      for (const transaction of group) {
        quarantine(
          transaction,
          createDiagnostic({
            code: 'CONFLICTING_RECORD_ID',
            file: transaction.file,
            sourceRow: transaction.sourceRow,
            recordId: transaction.recordId,
            field: null,
            message: 'Record ID appears with conflicting content; all conflicting rows are quarantined.',
            affectedReferences: [transaction.recordId, transaction.documentRef],
            group: groupFor(transaction),
          }),
          taint,
        );
      }
      continue;
    }

    const ordered = group.slice().sort((left, right) => left.sourceRow - right.sourceRow);
    const kept = ordered[0];
    for (let index = 1; index < ordered.length; index += 1) {
      const transaction = ordered[index];
      transaction.disposition = 'duplicateSuppressed';
      transaction.diagnostics.push(
        duplicateImportDiagnostic(
          transaction.file,
          transaction.sourceRow,
          transaction.recordId,
          kept.sourceRow,
          [transaction.recordId, transaction.documentRef],
          groupFor(transaction),
        ),
      );
    }
  }
}

function zeroCounts(): FreightRowCounts {
  return { accepted: 0, rejected: 0, duplicateSuppressed: 0, futureExcluded: 0 };
}

function count<T extends { disposition: 'accepted' | 'rejected' | 'futureExcluded' | 'duplicateSuppressed' }>(
  rows: readonly T[],
): FreightRowCounts {
  const counts = zeroCounts();
  for (const row of rows) counts[row.disposition] += 1;
  return counts;
}

export function countRows(
  jobs: readonly ParsedJob[],
  customerTransactions: readonly ParsedTransaction[],
  supplierTransactions: readonly ParsedTransaction[],
): FreightRowCountsByFile {
  return {
    jobs: count(jobs),
    customerTransactions: count(customerTransactions),
    supplierTransactions: count(supplierTransactions),
  };
}
