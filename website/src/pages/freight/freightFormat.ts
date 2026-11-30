import type {
  DiagnosticCode,
  DiagnosticSeverity,
  FindingCode,
  FreightJobStatus,
  InvoiceDueStatus,
  IsoDateString,
  PaisaString,
  ReliabilityValue,
  RunStatus,
} from '../../freight/index';

export interface FreightFormatOptions {
  locale?: string;
  unknownText?: string;
}

export interface FreightDateOptions extends FreightFormatOptions {
  timeZone?: string;
}

const DEFAULT_LOCALE = 'en-US';
const DEFAULT_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function formatFreightPaisa(
  value: PaisaString | null | undefined,
  options: FreightFormatOptions = {},
): string {
  if (value === null || value === undefined) return options.unknownText ?? 'Unknown';
  const paisa = BigInt(value);
  const negative = paisa < 0n;
  const absolute = negative ? -paisa : paisa;
  const whole = new Intl.NumberFormat(options.locale ?? DEFAULT_LOCALE, {
    useGrouping: true,
  }).format(absolute / 100n);
  const fraction = (absolute % 100n).toString().padStart(2, '0');
  return `${negative ? '-' : ''}PKR ${whole}.${fraction}`;
}

export function formatFreightMoneyOrDash(
  value: PaisaString | null | undefined,
  options: FreightFormatOptions = {},
): string {
  return formatFreightPaisa(value, { unknownText: options.unknownText ?? '—' });
}

export function formatFreightPercent(
  value: string | null | undefined,
  options: FreightFormatOptions = {},
): string {
  if (value === null || value === undefined || value.trim() === '') {
    return options.unknownText ?? 'N/A';
  }
  return `${value.trim()}%`;
}

export function formatFreightDate(
  value: IsoDateString | null | undefined,
  options: FreightDateOptions = {},
): string {
  const unknown = options.unknownText ?? 'Unknown';
  if (value === null || value === undefined) return unknown;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match === null) return unknown;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  date.setFullYear(year);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return unknown;
  }

  return new Intl.DateTimeFormat(options.locale ?? DEFAULT_LOCALE, {
    dateStyle: 'medium',
    timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
  }).format(date);
}

export const FREIGHT_FINDING_LABELS: Record<FindingCode, string> = {
  UNDERBILLING: 'Underbilling',
  EXCESS_SUPPLIER_COST: 'Excess supplier charges',
  OUTSTANDING_RECEIVABLE: 'Unpaid customer invoices',
  UNBILLED_REIMBURSEMENT: 'Unbilled reimbursements',
  DUPLICATE_SUPPLIER_INVOICE: 'Duplicate supplier invoices',
  NEGATIVE_JOB_MARGIN: 'Negative job margin',
};

export const FREIGHT_DUE_STATUS_LABELS: Record<InvoiceDueStatus, string> = {
  SETTLED: 'Settled',
  OVERDUE: 'Overdue',
  NOT_DUE: 'Not yet due',
  DUE_TODAY: 'Due today',
  UNKNOWN_DUE_DATE: 'Due date unknown',
};

export const FREIGHT_RELIABILITY_LABELS: Record<ReliabilityValue, string> = {
  RELIABLE: 'Complete',
  PARTIAL: 'Some records missing',
  UNKNOWN: 'Unknown',
};

export const FREIGHT_JOB_STATUS_LABELS: Record<FreightJobStatus, string> = {
  OPEN: 'Open',
  BILLABLE: 'Ready to bill',
  CLOSED: 'Closed',
};

export const FREIGHT_SEVERITY_LABELS: Record<DiagnosticSeverity, string> = {
  BLOCK: 'Stops the analysis',
  ERROR: 'Needs correction',
  WARNING: 'Needs attention',
  INFO: 'For information',
};

export const FREIGHT_DIAGNOSTIC_TITLES: Record<DiagnosticCode, string> = {
  FILE_MISSING: 'A required file is missing',
  FILE_LIMIT_EXCEEDED: 'A file is too large or has too many rows',
  INVALID_ENCODING: 'A file could not be read as text',
  INVALID_CSV: 'A file is not a valid CSV',
  INVALID_HEADER: 'A file has unexpected column names',
  MISSING_PRIMARY_KEY: 'A record has no reference',
  DUPLICATE_JOB_ID: 'A job appears more than once',
  REQUIRED_FIELD_MISSING: 'A required value is blank',
  INVALID_DATE: 'A date is not valid',
  INVALID_AMOUNT: 'An amount is not valid',
  INVALID_ENUM: 'A choice is not recognised',
  INVALID_TEXT: 'A text value is not valid',
  INVALID_CONDITIONAL_FIELD: 'A related value is missing or unexpected',
  INVALID_DUE_DATE: 'A due date is not valid',
  UNKNOWN_JOB: 'A record refers to a job not in the snapshot',
  CUSTOMER_MISMATCH: 'A receipt refers to a different customer',
  CONFLICTING_RECORD_ID: 'A record reference is used for different details',
  AMBIGUOUS_INVOICE_ID: 'An invoice number is used for more than one charge',
  AMBIGUOUS_PAYMENT_ID: 'A payment number is used for more than one record',
  AMBIGUOUS_CHARGE_REF: 'A charge reference is used in more than one place',
  UNMATCHED_PAYMENT: 'A payment does not match an invoice',
  PAYMENT_BEFORE_INVOICE: 'A payment is dated before its invoice',
  DUPLICATE_IMPORT: 'An identical row was supplied twice',
  FUTURE_EXCLUDED: 'A record is dated after the analysis date',
  UNKNOWN_DUE_DATE: 'A due date is missing',
  UNKNOWN_BASELINE: 'An approved baseline is missing',
  INCOMPLETE_COVERAGE: 'Some revenue or cost records are incomplete',
  UNLINKED_CHARGE_REF: 'A charge reference has no linked invoice',
  EXCESS_PAYMENT: 'A payment is larger than its invoice',
};

export const FREIGHT_RUN_STATUS_LABELS: Record<RunStatus | 'BLOCKED', string> = {
  COMPLETE: 'Checks passed',
  PARTIAL_DATA: 'Some records were not used',
  BLOCKED: 'Nothing was analysed',
};

export const FREIGHT_STATUS_BANNERS = {
  empty: 'No analysis yet',
  loading: 'Checking the files…',
  blocked: 'Nothing was analysed',
  partial: 'Some records were not used',
  success: 'Checks passed. You can review the dashboard.',
} as const;
