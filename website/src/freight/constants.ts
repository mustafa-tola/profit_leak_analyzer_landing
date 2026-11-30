import type { FreightFileKey, FreightFileName } from './types';

export const DEFAULT_SCHEMA_VERSION = 'freight-schema-v1';
export const DEFAULT_RULE_VERSION = 'freight-rules-v1';

export const MAX_FILE_BYTES = 1024 * 1024;
export const MAX_DATA_ROWS = 1000;
export const MAX_IDENTIFIER_CODE_POINTS = 128;
export const MAX_TEXT_CODE_POINTS = 256;
export const MAX_AMOUNT_PAISA = 1_000_000_000_000n;
export const MAX_AGGREGATE_ABS_PAISA = 10_000_000_000_000_000n;

export const FILE_ORDER: readonly FreightFileKey[] = [
  'jobs',
  'customerTransactions',
  'supplierTransactions',
];

export const FILE_NAMES: Record<FreightFileKey, FreightFileName> = {
  jobs: 'jobs.csv',
  customerTransactions: 'customer_transactions.csv',
  supplierTransactions: 'supplier_transactions.csv',
};

export const JOB_HEADER: readonly string[] = [
  'job_id',
  'customer_id',
  'job_date',
  'direction',
  'transport_mode',
  'status',
  'expected_revenue',
  'expected_cost',
  'revenue_complete',
  'cost_complete',
  'origin',
  'destination',
];

export const CUSTOMER_HEADER: readonly string[] = [
  'record_id',
  'job_id',
  'customer_id',
  'transaction_type',
  'document_ref',
  'related_invoice_ref',
  'transaction_date',
  'due_date',
  'amount',
  'charge_ref',
];

export const SUPPLIER_HEADER: readonly string[] = [
  'record_id',
  'job_id',
  'supplier_id',
  'transaction_type',
  'document_ref',
  'related_invoice_ref',
  'transaction_date',
  'due_date',
  'amount',
  'cost_category',
  'reimbursable',
  'charge_ref',
  'approved_recovery_amount',
];

export const HEADERS: Record<FreightFileKey, readonly string[]> = {
  jobs: JOB_HEADER,
  customerTransactions: CUSTOMER_HEADER,
  supplierTransactions: SUPPLIER_HEADER,
};

export const DIRECTIONS = ['IMPORT', 'EXPORT'] as const;
export const TRANSPORT_MODES = ['SEA', 'AIR', 'ROAD'] as const;
export const JOB_STATUSES = ['OPEN', 'BILLABLE', 'CLOSED'] as const;
export const CUSTOMER_TRANSACTION_TYPES = ['INVOICE', 'RECEIPT'] as const;
export const SUPPLIER_TRANSACTION_TYPES = ['INVOICE', 'PAYMENT'] as const;
export const COST_CATEGORIES = [
  'FREIGHT',
  'TRANSPORT',
  'HANDLING',
  'DOCUMENTATION',
  'DETENTION',
  'OTHER',
] as const;
export const BOOLEANS = ['TRUE', 'FALSE'] as const;

export type FreightTransactionKind = 'customer' | 'supplier';

export function isOneOf<T extends string>(values: readonly T[], value: string): value is T {
  for (const candidate of values) {
    if (value === candidate) return true;
  }
  return false;
}

export function transactionLabel(kind: FreightTransactionKind, transactionType: string): string {
  if (kind === 'customer') {
    return transactionType === 'RECEIPT' ? 'Receipt' : 'Customer invoice';
  }
  return transactionType === 'PAYMENT' ? 'Payment' : 'Supplier invoice';
}

export function transactionFileOrder(file: FreightFileName): number {
  if (file === 'jobs.csv') return 0;
  if (file === 'customer_transactions.csv') return 1;
  return 2;
}
