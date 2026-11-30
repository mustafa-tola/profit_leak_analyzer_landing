import {
  BOOLEANS,
  COST_CATEGORIES,
  CUSTOMER_HEADER,
  CUSTOMER_TRANSACTION_TYPES,
  FILE_NAMES,
  SUPPLIER_HEADER,
  SUPPLIER_TRANSACTION_TYPES,
  isOneOf,
  type FreightTransactionKind,
} from './constants';
import { compareIsoDate, isValidIsoDate } from './date';
import { createDiagnostic, type DiagnosticGroup, type OrderedDiagnostic } from './diagnostics';
import { InvalidMoneyError, parseMoney } from './money';
import { trimField, validateText, type TextValidation } from './text';
import type { FreightFileName } from './types';

export type TransactionDisposition = 'accepted' | 'rejected' | 'futureExcluded' | 'duplicateSuppressed';

export interface ParsedTransaction {
  kind: FreightTransactionKind;
  file: FreightFileName;
  sourceRow: number;
  recordId: string;
  jobId: string;
  counterpartyId: string;
  transactionType: string;
  documentRef: string;
  relatedInvoiceRef: string | null;
  transactionDate: string;
  dueDate: string | null;
  amount: bigint;
  chargeRef: string | null;
  costCategory: string | null;
  reimbursable: boolean | null;
  approvedRecovery: bigint | null;
  disposition: TransactionDisposition;
  diagnostics: OrderedDiagnostic[];
  normalizedContent: string;
}

type RowDiagnosticCode =
  | 'REQUIRED_FIELD_MISSING'
  | 'INVALID_DATE'
  | 'INVALID_AMOUNT'
  | 'INVALID_ENUM'
  | 'INVALID_TEXT'
  | 'INVALID_CONDITIONAL_FIELD'
  | 'INVALID_DUE_DATE';

interface DiagnosticSink {
  (code: RowDiagnosticCode, field: string | null, message: string): void;
}

const CUSTOMER_INDEX = {
  recordId: CUSTOMER_HEADER.indexOf('record_id'),
  jobId: CUSTOMER_HEADER.indexOf('job_id'),
  customerId: CUSTOMER_HEADER.indexOf('customer_id'),
  transactionType: CUSTOMER_HEADER.indexOf('transaction_type'),
  documentRef: CUSTOMER_HEADER.indexOf('document_ref'),
  relatedInvoiceRef: CUSTOMER_HEADER.indexOf('related_invoice_ref'),
  transactionDate: CUSTOMER_HEADER.indexOf('transaction_date'),
  dueDate: CUSTOMER_HEADER.indexOf('due_date'),
  amount: CUSTOMER_HEADER.indexOf('amount'),
  chargeRef: CUSTOMER_HEADER.indexOf('charge_ref'),
};

const SUPPLIER_INDEX = {
  recordId: SUPPLIER_HEADER.indexOf('record_id'),
  jobId: SUPPLIER_HEADER.indexOf('job_id'),
  supplierId: SUPPLIER_HEADER.indexOf('supplier_id'),
  transactionType: SUPPLIER_HEADER.indexOf('transaction_type'),
  documentRef: SUPPLIER_HEADER.indexOf('document_ref'),
  relatedInvoiceRef: SUPPLIER_HEADER.indexOf('related_invoice_ref'),
  transactionDate: SUPPLIER_HEADER.indexOf('transaction_date'),
  dueDate: SUPPLIER_HEADER.indexOf('due_date'),
  amount: SUPPLIER_HEADER.indexOf('amount'),
  costCategory: SUPPLIER_HEADER.indexOf('cost_category'),
  reimbursable: SUPPLIER_HEADER.indexOf('reimbursable'),
  chargeRef: SUPPLIER_HEADER.indexOf('charge_ref'),
  approvedRecovery: SUPPLIER_HEADER.indexOf('approved_recovery_amount'),
};

function textMessage(field: string, validation: TextValidation): string {
  if (validation.reason === 'BLANK') return `Required field ${field} is blank; the row is quarantined.`;
  if (validation.reason === 'TOO_LONG') {
    return `Field ${field} exceeds ${validation.maxLength} characters; the row is quarantined.`;
  }
  return `Field ${field} contains a control character or embedded BOM; the row is quarantined.`;
}

function validateTextFields(
  fields: readonly string[],
  header: readonly string[],
  required: ReadonlySet<string>,
  add: DiagnosticSink,
): void {
  for (const field of header) {
    const validation = validateText(fields[header.indexOf(field)], field, required.has(field));
    if (!validation.ok) add('INVALID_TEXT', field, textMessage(field, validation));
  }
}

function validateDateField(value: string, field: string, add: DiagnosticSink): boolean {
  if (value.length === 0) return false;
  if (!isValidIsoDate(value)) {
    add('INVALID_DATE', field, `${field} is not a real Gregorian YYYY-MM-DD date; the row is quarantined.`);
    return false;
  }
  return true;
}

function validateDueDate(dueDate: string, transactionDate: string, add: DiagnosticSink): void {
  const dueIsValid = validateDateField(dueDate, 'due_date', add);
  const transactionIsValid = transactionDate.length > 0 && isValidIsoDate(transactionDate);
  if (dueIsValid && transactionIsValid && compareIsoDate(dueDate, transactionDate) < 0) {
    add('INVALID_DUE_DATE', 'due_date', 'Due date precedes the transaction date; the row is quarantined.');
  }
}

function parsePositiveAmount(value: string, add: DiagnosticSink): bigint {
  if (value.length === 0) {
    add('REQUIRED_FIELD_MISSING', 'amount', 'Required field amount is blank; the row is quarantined.');
    return 0n;
  }
  try {
    return parseMoney(value, { allowBlank: false, allowZero: false }) ?? 0n;
  } catch (error) {
    if (error instanceof InvalidMoneyError) {
      add('INVALID_AMOUNT', 'amount', 'amount is not a valid positive money amount; the row is quarantined.');
    }
    return 0n;
  }
}

function parseNonnegativeAmount(value: string, field: string, add: DiagnosticSink): bigint | null {
  if (value.length === 0) return null;
  try {
    return parseMoney(value, { allowBlank: true, allowZero: true });
  } catch (error) {
    if (error instanceof InvalidMoneyError) {
      add('INVALID_AMOUNT', field, `${field} is not a valid non-negative money amount; the row is quarantined.`);
    }
    return null;
  }
}

function makeSink(
  kind: FreightTransactionKind,
  file: FreightFileName,
  sourceRow: number,
  recordId: string,
  diagnostics: OrderedDiagnostic[],
): DiagnosticSink {
  const group: DiagnosticGroup = kind === 'customer' ? 'customer' : 'supplier';
  return (code, field, message) => {
    diagnostics.push(
      createDiagnostic({
        code,
        file,
        sourceRow,
        ...(recordId.length > 0 ? { recordId } : {}),
        field,
        message,
        affectedReferences: recordId.length > 0 ? [recordId] : [],
        group,
      }),
    );
  };
}

export function parseTransactions(
  kind: FreightTransactionKind,
  rows: readonly string[][],
): ParsedTransaction[] {
  return kind === 'customer' ? parseCustomerTransactions(rows) : parseSupplierTransactions(rows);
}

function parseCustomerTransactions(rows: readonly string[][]): ParsedTransaction[] {
  const parsed: ParsedTransaction[] = [];
  const file = FILE_NAMES.customerTransactions;

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const fields = rows[rowIndex].map(trimField);
    const sourceRow = rowIndex + 1;
    const recordId = fields[CUSTOMER_INDEX.recordId];
    const diagnostics: OrderedDiagnostic[] = [];
    const add = makeSink('customer', file, sourceRow, recordId, diagnostics);

    validateTextFields(
      fields,
      CUSTOMER_HEADER,
      new Set(['record_id', 'job_id', 'customer_id', 'transaction_type', 'document_ref', 'transaction_date']),
      add,
    );

    const transactionType = fields[CUSTOMER_INDEX.transactionType];
    const relatedInvoiceRef = fields[CUSTOMER_INDEX.relatedInvoiceRef];
    const dueDate = fields[CUSTOMER_INDEX.dueDate];
    const chargeRef = fields[CUSTOMER_INDEX.chargeRef];
    const transactionDate = fields[CUSTOMER_INDEX.transactionDate];

    if (transactionType.length > 0 && !isOneOf(CUSTOMER_TRANSACTION_TYPES, transactionType)) {
      add('INVALID_ENUM', 'transaction_type', 'transaction_type is not an accepted value; the row is quarantined.');
    }

    if (transactionType === 'INVOICE') {
      if (relatedInvoiceRef.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'related_invoice_ref', 'A customer invoice must not reference another invoice; the row is quarantined.');
      }
    } else if (transactionType === 'RECEIPT') {
      if (relatedInvoiceRef.length === 0) {
        add('INVALID_CONDITIONAL_FIELD', 'related_invoice_ref', 'A receipt must reference an invoice; the row is quarantined.');
      }
      if (dueDate.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'due_date', 'A receipt must not have a due date; the row is quarantined.');
      }
      if (chargeRef.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'charge_ref', 'A receipt must not carry a reimbursement link; the row is quarantined.');
      }
    }

    validateDateField(transactionDate, 'transaction_date', add);
    if (transactionType === 'INVOICE' && dueDate.length > 0) {
      validateDueDate(dueDate, transactionDate, add);
    }

    const amount = parsePositiveAmount(fields[CUSTOMER_INDEX.amount], add);

    parsed.push({
      kind: 'customer',
      file,
      sourceRow,
      recordId,
      jobId: fields[CUSTOMER_INDEX.jobId],
      counterpartyId: fields[CUSTOMER_INDEX.customerId],
      transactionType,
      documentRef: fields[CUSTOMER_INDEX.documentRef],
      relatedInvoiceRef: relatedInvoiceRef.length > 0 ? relatedInvoiceRef : null,
      transactionDate,
      dueDate: dueDate.length > 0 ? dueDate : null,
      amount,
      chargeRef: chargeRef.length > 0 ? chargeRef : null,
      costCategory: null,
      reimbursable: null,
      approvedRecovery: null,
      disposition: diagnostics.length === 0 ? 'accepted' : 'rejected',
      diagnostics,
      normalizedContent: fields.join('\u001f'),
    });
  }

  return parsed;
}

function parseSupplierTransactions(rows: readonly string[][]): ParsedTransaction[] {
  const parsed: ParsedTransaction[] = [];
  const file = FILE_NAMES.supplierTransactions;

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const fields = rows[rowIndex].map(trimField);
    const sourceRow = rowIndex + 1;
    const recordId = fields[SUPPLIER_INDEX.recordId];
    const diagnostics: OrderedDiagnostic[] = [];
    const add = makeSink('supplier', file, sourceRow, recordId, diagnostics);

    validateTextFields(
      fields,
      SUPPLIER_HEADER,
      new Set(['record_id', 'job_id', 'supplier_id', 'transaction_type', 'document_ref', 'transaction_date']),
      add,
    );

    const transactionType = fields[SUPPLIER_INDEX.transactionType];
    const relatedInvoiceRef = fields[SUPPLIER_INDEX.relatedInvoiceRef];
    const dueDate = fields[SUPPLIER_INDEX.dueDate];
    const costCategory = fields[SUPPLIER_INDEX.costCategory];
    const reimbursableValue = fields[SUPPLIER_INDEX.reimbursable];
    const chargeRef = fields[SUPPLIER_INDEX.chargeRef];
    const approvedRecoveryValue = fields[SUPPLIER_INDEX.approvedRecovery];
    const transactionDate = fields[SUPPLIER_INDEX.transactionDate];

    if (transactionType.length > 0 && !isOneOf(SUPPLIER_TRANSACTION_TYPES, transactionType)) {
      add('INVALID_ENUM', 'transaction_type', 'transaction_type is not an accepted value; the row is quarantined.');
    }

    if (transactionType === 'INVOICE') {
      if (relatedInvoiceRef.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'related_invoice_ref', 'A supplier invoice must not reference another invoice; the row is quarantined.');
      }
      if (costCategory.length === 0) {
        add('REQUIRED_FIELD_MISSING', 'cost_category', 'Required field cost_category is blank; the row is quarantined.');
      } else if (!isOneOf(COST_CATEGORIES, costCategory)) {
        add('INVALID_ENUM', 'cost_category', 'cost_category is not an accepted value; the row is quarantined.');
      }
      if (reimbursableValue.length === 0) {
        add('REQUIRED_FIELD_MISSING', 'reimbursable', 'Required field reimbursable is blank; the row is quarantined.');
      } else if (!isOneOf(BOOLEANS, reimbursableValue)) {
        add('INVALID_ENUM', 'reimbursable', 'reimbursable is not TRUE or FALSE; the row is quarantined.');
      } else if (reimbursableValue === 'TRUE') {
        if (chargeRef.length === 0) {
          add('INVALID_CONDITIONAL_FIELD', 'charge_ref', 'A reimbursable supplier invoice requires a charge reference; the row is quarantined.');
        }
        if (approvedRecoveryValue.length === 0) {
          add('INVALID_CONDITIONAL_FIELD', 'approved_recovery_amount', 'A reimbursable supplier invoice requires an approved recovery amount; the row is quarantined.');
        }
      } else {
        if (chargeRef.length > 0) {
          add('INVALID_CONDITIONAL_FIELD', 'charge_ref', 'A non-reimbursable supplier invoice must not have a charge reference; the row is quarantined.');
        }
        if (approvedRecoveryValue.length > 0) {
          add('INVALID_CONDITIONAL_FIELD', 'approved_recovery_amount', 'A non-reimbursable supplier invoice must not have an approved recovery amount; the row is quarantined.');
        }
      }
    } else if (transactionType === 'PAYMENT') {
      if (relatedInvoiceRef.length === 0) {
        add('INVALID_CONDITIONAL_FIELD', 'related_invoice_ref', 'A supplier payment must reference an invoice; the row is quarantined.');
      }
      if (dueDate.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'due_date', 'A supplier payment must not have a due date; the row is quarantined.');
      }
      if (costCategory.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'cost_category', 'A supplier payment must not have a cost category; the row is quarantined.');
      }
      if (reimbursableValue.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'reimbursable', 'A supplier payment must not be marked reimbursable; the row is quarantined.');
      }
      if (chargeRef.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'charge_ref', 'A supplier payment must not carry a reimbursement link; the row is quarantined.');
      }
      if (approvedRecoveryValue.length > 0) {
        add('INVALID_CONDITIONAL_FIELD', 'approved_recovery_amount', 'A supplier payment must not carry an approved recovery amount; the row is quarantined.');
      }
    }

    validateDateField(transactionDate, 'transaction_date', add);
    if (transactionType === 'INVOICE' && dueDate.length > 0) {
      validateDueDate(dueDate, transactionDate, add);
    }

    const amount = parsePositiveAmount(fields[SUPPLIER_INDEX.amount], add);
    const approvedRecovery = parseNonnegativeAmount(approvedRecoveryValue, 'approved_recovery_amount', add);

    parsed.push({
      kind: 'supplier',
      file,
      sourceRow,
      recordId,
      jobId: fields[SUPPLIER_INDEX.jobId],
      counterpartyId: fields[SUPPLIER_INDEX.supplierId],
      transactionType,
      documentRef: fields[SUPPLIER_INDEX.documentRef],
      relatedInvoiceRef: relatedInvoiceRef.length > 0 ? relatedInvoiceRef : null,
      transactionDate,
      dueDate: dueDate.length > 0 ? dueDate : null,
      amount,
      chargeRef: chargeRef.length > 0 ? chargeRef : null,
      costCategory: costCategory.length > 0 ? costCategory : null,
      reimbursable: reimbursableValue === 'TRUE' ? true : reimbursableValue === 'FALSE' ? false : null,
      approvedRecovery,
      disposition: diagnostics.length === 0 ? 'accepted' : 'rejected',
      diagnostics,
      normalizedContent: fields.join('\u001f'),
    });
  }

  return parsed;
}
