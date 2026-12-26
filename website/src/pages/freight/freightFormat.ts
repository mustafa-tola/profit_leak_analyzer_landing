import { enMessages } from '../../i18n/enMessages';
import { createTranslator, type MessageKey, type Translate } from '../../i18n/useTranslation';

export type { Translate };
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

/** English catalog translator for non-React helpers called outside the workspace. */
export const defaultFreightTranslate: Translate = createTranslator(enMessages);

function englishRecord<K extends string>(keys: Readonly<Record<K, MessageKey>>): Record<K, string> {
  return Object.fromEntries(
    (Object.entries(keys) as [K, MessageKey][]).map(([key, messageKey]) => [
      key,
      defaultFreightTranslate(messageKey),
    ]),
  ) as Record<K, string>;
}

export interface FreightFormatOptions {
  locale?: string;
  unknownText?: string;
  translate?: Translate;
}

export interface FreightDateOptions extends FreightFormatOptions {
  timeZone?: string;
}

const DEFAULT_LOCALE = 'en-US';
const DEFAULT_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

function unknownTextFor(options: FreightFormatOptions, key: MessageKey): string {
  return options.unknownText ?? options.translate?.(key) ?? defaultFreightTranslate(key);
}

export function formatFreightPaisa(
  value: PaisaString | null | undefined,
  options: FreightFormatOptions = {},
): string {
  if (value === null || value === undefined) return unknownTextFor(options, 'freight.format.unknown');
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
  return formatFreightPaisa(value, {
    ...options,
    unknownText: options.unknownText ?? defaultFreightTranslate('freight.format.dash'),
  });
}

export function formatFreightPercent(
  value: string | null | undefined,
  options: FreightFormatOptions = {},
): string {
  if (value === null || value === undefined || value.trim() === '') {
    return unknownTextFor(options, 'freight.format.notApplicable');
  }
  return `${value.trim()}%`;
}

export function formatFreightDate(
  value: IsoDateString | null | undefined,
  options: FreightDateOptions = {},
): string {
  const unknown = unknownTextFor(options, 'freight.format.unknown');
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

export const FINDING_LABEL_KEYS: Record<FindingCode, MessageKey> = {
  UNDERBILLING: 'freight.format.findingLabels.UNDERBILLING',
  EXCESS_SUPPLIER_COST: 'freight.format.findingLabels.EXCESS_SUPPLIER_COST',
  OUTSTANDING_RECEIVABLE: 'freight.format.findingLabels.OUTSTANDING_RECEIVABLE',
  UNBILLED_REIMBURSEMENT: 'freight.format.findingLabels.UNBILLED_REIMBURSEMENT',
  DUPLICATE_SUPPLIER_INVOICE: 'freight.format.findingLabels.DUPLICATE_SUPPLIER_INVOICE',
  NEGATIVE_JOB_MARGIN: 'freight.format.findingLabels.NEGATIVE_JOB_MARGIN',
};

export const DUE_STATUS_LABEL_KEYS: Record<InvoiceDueStatus, MessageKey> = {
  SETTLED: 'freight.format.dueStatusLabels.SETTLED',
  OVERDUE: 'freight.format.dueStatusLabels.OVERDUE',
  NOT_DUE: 'freight.format.dueStatusLabels.NOT_DUE',
  DUE_TODAY: 'freight.format.dueStatusLabels.DUE_TODAY',
  UNKNOWN_DUE_DATE: 'freight.format.dueStatusLabels.UNKNOWN_DUE_DATE',
};

export const RELIABILITY_LABEL_KEYS: Record<ReliabilityValue, MessageKey> = {
  RELIABLE: 'freight.format.reliabilityLabels.RELIABLE',
  PARTIAL: 'freight.format.reliabilityLabels.PARTIAL',
  UNKNOWN: 'freight.format.reliabilityLabels.UNKNOWN',
};

export const JOB_STATUS_LABEL_KEYS: Record<FreightJobStatus, MessageKey> = {
  OPEN: 'freight.format.jobStatusLabels.OPEN',
  BILLABLE: 'freight.format.jobStatusLabels.BILLABLE',
  CLOSED: 'freight.format.jobStatusLabels.CLOSED',
};

export const SEVERITY_LABEL_KEYS: Record<DiagnosticSeverity, MessageKey> = {
  BLOCK: 'freight.format.severityLabels.BLOCK',
  ERROR: 'freight.format.severityLabels.ERROR',
  WARNING: 'freight.format.severityLabels.WARNING',
  INFO: 'freight.format.severityLabels.INFO',
};

export const DIAGNOSTIC_TITLE_KEYS: Record<DiagnosticCode, MessageKey> = {
  FILE_MISSING: 'freight.format.diagnosticTitles.FILE_MISSING',
  FILE_LIMIT_EXCEEDED: 'freight.format.diagnosticTitles.FILE_LIMIT_EXCEEDED',
  INVALID_ENCODING: 'freight.format.diagnosticTitles.INVALID_ENCODING',
  INVALID_CSV: 'freight.format.diagnosticTitles.INVALID_CSV',
  INVALID_HEADER: 'freight.format.diagnosticTitles.INVALID_HEADER',
  MISSING_PRIMARY_KEY: 'freight.format.diagnosticTitles.MISSING_PRIMARY_KEY',
  DUPLICATE_JOB_ID: 'freight.format.diagnosticTitles.DUPLICATE_JOB_ID',
  REQUIRED_FIELD_MISSING: 'freight.format.diagnosticTitles.REQUIRED_FIELD_MISSING',
  INVALID_DATE: 'freight.format.diagnosticTitles.INVALID_DATE',
  INVALID_AMOUNT: 'freight.format.diagnosticTitles.INVALID_AMOUNT',
  INVALID_ENUM: 'freight.format.diagnosticTitles.INVALID_ENUM',
  INVALID_TEXT: 'freight.format.diagnosticTitles.INVALID_TEXT',
  INVALID_CONDITIONAL_FIELD: 'freight.format.diagnosticTitles.INVALID_CONDITIONAL_FIELD',
  INVALID_DUE_DATE: 'freight.format.diagnosticTitles.INVALID_DUE_DATE',
  UNKNOWN_JOB: 'freight.format.diagnosticTitles.UNKNOWN_JOB',
  CUSTOMER_MISMATCH: 'freight.format.diagnosticTitles.CUSTOMER_MISMATCH',
  CONFLICTING_RECORD_ID: 'freight.format.diagnosticTitles.CONFLICTING_RECORD_ID',
  AMBIGUOUS_INVOICE_ID: 'freight.format.diagnosticTitles.AMBIGUOUS_INVOICE_ID',
  AMBIGUOUS_PAYMENT_ID: 'freight.format.diagnosticTitles.AMBIGUOUS_PAYMENT_ID',
  AMBIGUOUS_CHARGE_REF: 'freight.format.diagnosticTitles.AMBIGUOUS_CHARGE_REF',
  UNMATCHED_PAYMENT: 'freight.format.diagnosticTitles.UNMATCHED_PAYMENT',
  PAYMENT_BEFORE_INVOICE: 'freight.format.diagnosticTitles.PAYMENT_BEFORE_INVOICE',
  DUPLICATE_IMPORT: 'freight.format.diagnosticTitles.DUPLICATE_IMPORT',
  FUTURE_EXCLUDED: 'freight.format.diagnosticTitles.FUTURE_EXCLUDED',
  UNKNOWN_DUE_DATE: 'freight.format.diagnosticTitles.UNKNOWN_DUE_DATE',
  UNKNOWN_BASELINE: 'freight.format.diagnosticTitles.UNKNOWN_BASELINE',
  INCOMPLETE_COVERAGE: 'freight.format.diagnosticTitles.INCOMPLETE_COVERAGE',
  UNLINKED_CHARGE_REF: 'freight.format.diagnosticTitles.UNLINKED_CHARGE_REF',
  EXCESS_PAYMENT: 'freight.format.diagnosticTitles.EXCESS_PAYMENT',
};

export const RUN_STATUS_LABEL_KEYS: Record<RunStatus | 'BLOCKED', MessageKey> = {
  COMPLETE: 'freight.format.runStatusLabels.COMPLETE',
  PARTIAL_DATA: 'freight.format.runStatusLabels.PARTIAL_DATA',
  BLOCKED: 'freight.format.runStatusLabels.BLOCKED',
};

export const FREIGHT_STATUS_BANNER_KEYS = {
  empty: 'freight.format.statusBanners.empty',
  loading: 'freight.format.statusBanners.loading',
  blocked: 'freight.format.statusBanners.blocked',
  partial: 'freight.format.statusBanners.partial',
  success: 'freight.format.statusBanners.success',
} as const satisfies Record<string, MessageKey>;

export function freightFindingLabel(
  code: FindingCode,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(FINDING_LABEL_KEYS[code]);
}

export function freightDueStatusLabel(
  status: InvoiceDueStatus,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(DUE_STATUS_LABEL_KEYS[status]);
}

export function freightReliabilityLabel(
  value: ReliabilityValue,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(RELIABILITY_LABEL_KEYS[value]);
}

export function freightJobStatusLabel(
  status: FreightJobStatus,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(JOB_STATUS_LABEL_KEYS[status]);
}

export function freightSeverityLabel(
  severity: DiagnosticSeverity,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(SEVERITY_LABEL_KEYS[severity]);
}

export function freightDiagnosticTitle(
  code: DiagnosticCode,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(DIAGNOSTIC_TITLE_KEYS[code]);
}

export function freightRunStatusLabel(
  status: RunStatus | 'BLOCKED',
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(RUN_STATUS_LABEL_KEYS[status]);
}

export function freightStatusBanner(
  key: keyof typeof FREIGHT_STATUS_BANNER_KEYS,
  translate: Translate = defaultFreightTranslate,
): string {
  return translate(FREIGHT_STATUS_BANNER_KEYS[key]);
}

export const FREIGHT_FINDING_LABELS = englishRecord(FINDING_LABEL_KEYS);
export const FREIGHT_DUE_STATUS_LABELS = englishRecord(DUE_STATUS_LABEL_KEYS);
export const FREIGHT_RELIABILITY_LABELS = englishRecord(RELIABILITY_LABEL_KEYS);
export const FREIGHT_JOB_STATUS_LABELS = englishRecord(JOB_STATUS_LABEL_KEYS);
export const FREIGHT_SEVERITY_LABELS = englishRecord(SEVERITY_LABEL_KEYS);
export const FREIGHT_DIAGNOSTIC_TITLES = englishRecord(DIAGNOSTIC_TITLE_KEYS);
export const FREIGHT_RUN_STATUS_LABELS = englishRecord(RUN_STATUS_LABEL_KEYS);
export const FREIGHT_STATUS_BANNERS = englishRecord(FREIGHT_STATUS_BANNER_KEYS);
