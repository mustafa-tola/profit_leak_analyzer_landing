import { transactionFileOrder, transactionLabel, type FreightTransactionKind } from './constants';
import { formatPkr } from './money';
import type {
  DiagnosticCode,
  DiagnosticSeverity,
  FreightDiagnostic,
  FreightFileName,
} from './types';

export type DiagnosticGroup =
  | 'input'
  | 'excess'
  | 'customer'
  | 'supplier'
  | 'otherJob'
  | 'unknownDue'
  | 'unknownBaseline'
  | 'declaredCoverage'
  | 'quarantineCoverage';

export interface OrderedDiagnostic extends FreightDiagnostic {
  group: DiagnosticGroup;
}

export interface DiagnosticInput {
  code: DiagnosticCode;
  file: FreightFileName | 'INPUT';
  sourceRow: number | null;
  recordId?: string;
  jobId?: string;
  field: string | null;
  message: string;
  affectedReferences: string[];
  group: DiagnosticGroup;
  severity?: DiagnosticSeverity;
}

const SEVERITY_BY_CODE: Record<DiagnosticCode, DiagnosticSeverity> = {
  FILE_MISSING: 'BLOCK',
  FILE_LIMIT_EXCEEDED: 'BLOCK',
  INVALID_ENCODING: 'BLOCK',
  INVALID_CSV: 'BLOCK',
  INVALID_HEADER: 'BLOCK',
  MISSING_PRIMARY_KEY: 'BLOCK',
  DUPLICATE_JOB_ID: 'BLOCK',
  REQUIRED_FIELD_MISSING: 'ERROR',
  INVALID_DATE: 'ERROR',
  INVALID_AMOUNT: 'ERROR',
  INVALID_ENUM: 'ERROR',
  INVALID_TEXT: 'ERROR',
  INVALID_CONDITIONAL_FIELD: 'ERROR',
  INVALID_DUE_DATE: 'ERROR',
  UNKNOWN_JOB: 'ERROR',
  CUSTOMER_MISMATCH: 'ERROR',
  CONFLICTING_RECORD_ID: 'ERROR',
  AMBIGUOUS_INVOICE_ID: 'ERROR',
  AMBIGUOUS_PAYMENT_ID: 'ERROR',
  AMBIGUOUS_CHARGE_REF: 'ERROR',
  UNMATCHED_PAYMENT: 'ERROR',
  PAYMENT_BEFORE_INVOICE: 'ERROR',
  DUPLICATE_IMPORT: 'INFO',
  FUTURE_EXCLUDED: 'INFO',
  UNKNOWN_DUE_DATE: 'WARNING',
  UNKNOWN_BASELINE: 'WARNING',
  INCOMPLETE_COVERAGE: 'WARNING',
  UNLINKED_CHARGE_REF: 'WARNING',
  EXCESS_PAYMENT: 'WARNING',
};

const GROUP_ORDER: readonly DiagnosticGroup[] = [
  'input',
  'excess',
  'customer',
  'supplier',
  'otherJob',
  'unknownDue',
  'unknownBaseline',
  'declaredCoverage',
  'quarantineCoverage',
];

function diagnosticFileOrder(file: FreightFileName | 'INPUT'): number {
  return file === 'INPUT' ? -1 : transactionFileOrder(file);
}

export function codeUnitCompare(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function createDiagnostic(input: DiagnosticInput): OrderedDiagnostic {
  const head: Partial<FreightDiagnostic> & Pick<FreightDiagnostic, 'code' | 'severity' | 'file' | 'sourceRow'> = {
    code: input.code,
    severity: input.severity ?? SEVERITY_BY_CODE[input.code],
    file: input.file,
    sourceRow: input.sourceRow,
  };
  if (input.recordId !== undefined) head.recordId = input.recordId;
  if (input.jobId !== undefined) head.jobId = input.jobId;
  return {
    ...head,
    field: input.field,
    message: input.message,
    affectedReferences: input.affectedReferences.slice(),
    group: input.group,
  };
}

export function finalizeDiagnostics(diagnostics: readonly OrderedDiagnostic[]): FreightDiagnostic[] {
  const result: FreightDiagnostic[] = [];

  for (const group of GROUP_ORDER) {
    const members = diagnostics.filter((diagnostic) => diagnostic.group === group);
    members.sort((left, right) => {
      const leftRow = left.sourceRow ?? -1;
      const rightRow = right.sourceRow ?? -1;
      if (leftRow !== rightRow) return leftRow - rightRow;
      const codeOrder = codeUnitCompare(left.code, right.code);
      if (codeOrder !== 0) return codeOrder;
      return diagnosticFileOrder(left.file) - diagnosticFileOrder(right.file);
    });

    for (const diagnostic of members) {
      const head: Partial<FreightDiagnostic> & Pick<FreightDiagnostic, 'code' | 'severity' | 'file' | 'sourceRow'> = {
        code: diagnostic.code,
        severity: diagnostic.severity,
        file: diagnostic.file,
        sourceRow: diagnostic.sourceRow,
      };
      if (diagnostic.recordId !== undefined) head.recordId = diagnostic.recordId;
      if (diagnostic.jobId !== undefined) head.jobId = diagnostic.jobId;
      result.push({
        ...head,
        field: diagnostic.field,
        message: diagnostic.message,
        affectedReferences: diagnostic.affectedReferences.slice(),
      });
    }
  }

  return result;
}

export function cutoffDiagnostic(cutoff: string): OrderedDiagnostic {
  return createDiagnostic({
    code: 'INVALID_DATE',
    file: 'INPUT',
    sourceRow: null,
    field: 'cutoff',
    message: `Analysis cutoff "${cutoff}" is not a real Gregorian YYYY-MM-DD date.`,
    affectedReferences: [],
    group: 'input',
  });
}

export function fileDiagnostic(
  code: 'FILE_MISSING' | 'FILE_LIMIT_EXCEEDED' | 'INVALID_ENCODING' | 'INVALID_CSV' | 'INVALID_HEADER',
  file: FreightFileName,
  message: string,
  group: DiagnosticGroup = 'otherJob',
): OrderedDiagnostic {
  return createDiagnostic({
    code,
    file,
    sourceRow: null,
    field: null,
    message,
    affectedReferences: [],
    group,
  });
}

export function futureExcludedDiagnostic(
  kind: FreightTransactionKind,
  transactionType: string,
  file: FreightFileName,
  sourceRow: number,
  recordId: string,
  references: string[],
  group: DiagnosticGroup,
): OrderedDiagnostic {
  const label = transactionLabel(kind, transactionType);
  return createDiagnostic({
    code: 'FUTURE_EXCLUDED',
    file,
    sourceRow,
    recordId,
    field: 'transaction_date',
    message: `${label} is dated after the analysis cutoff and is excluded from this run.`,
    affectedReferences: references,
    group,
  });
}

export function duplicateImportDiagnostic(
  file: FreightFileName,
  sourceRow: number,
  recordId: string,
  keptSourceRow: number,
  references: string[],
  group: DiagnosticGroup,
): OrderedDiagnostic {
  return createDiagnostic({
    code: 'DUPLICATE_IMPORT',
    file,
    sourceRow,
    recordId,
    field: null,
    message: `Exact repeat of source row ${keptSourceRow}; the repeated row is suppressed and counted once.`,
    affectedReferences: references,
    group,
  });
}

export function excessPaymentDiagnostic(
  kind: FreightTransactionKind,
  file: FreightFileName,
  sourceRow: number,
  recordId: string,
  excessPaisa: bigint,
  references: string[],
): OrderedDiagnostic {
  const label = kind === 'customer' ? 'Receipt' : 'Payment';
  return createDiagnostic({
    code: 'EXCESS_PAYMENT',
    file,
    sourceRow,
    recordId,
    field: 'amount',
    message: `${label} exceeds its linked invoice by ${formatPkr(excessPaisa)}; the excess is reported separately.`,
    affectedReferences: references,
    group: 'excess',
  });
}

export function unknownDueDiagnostic(
  kind: FreightTransactionKind,
  file: FreightFileName,
  sourceRow: number,
  recordId: string,
  references: string[],
): OrderedDiagnostic {
  const label = kind === 'customer' ? 'Customer invoice' : 'Supplier invoice';
  return createDiagnostic({
    code: 'UNKNOWN_DUE_DATE',
    file,
    sourceRow,
    recordId,
    field: 'due_date',
    message: `${label} has no due date; aging status is unknown.`,
    affectedReferences: references,
    group: 'unknownDue',
  });
}
