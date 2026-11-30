import { transactionLabel } from './constants';
import { compareIsoDate } from './date';
import {
  createDiagnostic,
  excessPaymentDiagnostic,
  unknownDueDiagnostic,
  type DiagnosticGroup,
  type OrderedDiagnostic,
} from './diagnostics';
import { quarantine, type TaintTracker } from './identity';
import { checkedAdd, checkedSubtract } from './money';
import type { ParsedTransaction } from './parseTransactions';
import type { InvoiceDueStatus } from './types';

export interface InvoiceSettlement {
  invoice: ParsedTransaction;
  paidPaisa: bigint;
  allocatedPaisa: bigint;
  outstandingPaisa: bigint;
  excessPaisa: bigint;
  status: InvoiceDueStatus;
}

export interface PaymentMatchResult {
  settlements: InvoiceSettlement[];
  excessDiagnostics: OrderedDiagnostic[];
  unknownDueDiagnostics: OrderedDiagnostic[];
}

interface PaymentAllocation {
  invoice: ParsedTransaction;
  payment: ParsedTransaction;
}

function groupFor(transaction: ParsedTransaction): DiagnosticGroup {
  return transaction.kind === 'customer' ? 'customer' : 'supplier';
}

function isPayment(transaction: ParsedTransaction): boolean {
  return transaction.kind === 'customer'
    ? transaction.transactionType === 'RECEIPT'
    : transaction.transactionType === 'PAYMENT';
}

function identityKey(jobId: string, counterpartyId: string, documentRef: string): string {
  return `${jobId}\u001f${counterpartyId}\u001f${documentRef}`;
}

function dueStatus(
  invoice: ParsedTransaction,
  outstandingPaisa: bigint,
  cutoff: string,
): InvoiceDueStatus {
  if (outstandingPaisa === 0n) return 'SETTLED';
  if (invoice.dueDate === null) return 'UNKNOWN_DUE_DATE';
  const comparison = compareIsoDate(invoice.dueDate, cutoff);
  if (comparison < 0) return 'OVERDUE';
  if (comparison === 0) return 'DUE_TODAY';
  return 'NOT_DUE';
}

export function matchPayments(
  transactions: readonly ParsedTransaction[],
  cutoff: string,
  taint: TaintTracker,
): PaymentMatchResult {
  const active = transactions.filter((transaction) => transaction.disposition === 'accepted');
  const invoiceByKey = new Map<string, ParsedTransaction>();

  const invoices = active
    .filter((transaction) => transaction.transactionType === 'INVOICE')
    .slice()
    .sort((left, right) => left.sourceRow - right.sourceRow);

  for (const invoice of invoices) {
    const key = identityKey(invoice.jobId, invoice.counterpartyId, invoice.documentRef);
    if (!invoiceByKey.has(key)) invoiceByKey.set(key, invoice);
  }

  const payments = active
    .filter(isPayment)
    .slice()
    .sort((left, right) => left.sourceRow - right.sourceRow);

  const allocations: PaymentAllocation[] = [];

  for (const payment of payments) {
    const reference = payment.relatedInvoiceRef;
    const invoice =
      reference === null
        ? undefined
        : invoiceByKey.get(identityKey(payment.jobId, payment.counterpartyId, reference));

    if (invoice === undefined) {
      quarantine(
        payment,
        createDiagnostic({
          code: 'UNMATCHED_PAYMENT',
          file: payment.file,
          sourceRow: payment.sourceRow,
          recordId: payment.recordId,
          field: 'related_invoice_ref',
          message: `${transactionLabel(payment.kind, payment.transactionType)} has no accepted matching invoice, so it is quarantined.`,
          affectedReferences:
            reference === null ? [payment.documentRef] : [reference, payment.documentRef],
          group: groupFor(payment),
        }),
        taint,
      );
      continue;
    }

    if (compareIsoDate(invoice.transactionDate, payment.transactionDate) > 0) {
      quarantine(
        payment,
        createDiagnostic({
          code: 'PAYMENT_BEFORE_INVOICE',
          file: payment.file,
          sourceRow: payment.sourceRow,
          recordId: payment.recordId,
          field: 'transaction_date',
          message: `${transactionLabel(payment.kind, payment.transactionType)} is dated before its linked invoice, so it is quarantined.`,
          affectedReferences: [invoice.documentRef, payment.documentRef],
          group: groupFor(payment),
        }),
        taint,
      );
      continue;
    }

    allocations.push({ invoice, payment });
  }

  const paidByInvoice = new Map<ParsedTransaction, bigint>();
  const excessDiagnostics: OrderedDiagnostic[] = [];

  for (const allocation of allocations) {
    const invoice = allocation.invoice;
    const payment = allocation.payment;
    const previous = paidByInvoice.get(invoice) ?? 0n;
    const next = checkedAdd(previous, payment.amount);

    if (previous <= invoice.amount && next > invoice.amount) {
      excessDiagnostics.push(
        excessPaymentDiagnostic(
          payment.kind,
          payment.file,
          payment.sourceRow,
          payment.recordId,
          checkedSubtract(next, invoice.amount),
          [invoice.documentRef, payment.documentRef],
        ),
      );
    }
    paidByInvoice.set(invoice, next);
  }

  const settlements: InvoiceSettlement[] = [];
  const unknownDueDiagnostics: OrderedDiagnostic[] = [];

  for (const invoice of invoices) {
    if (invoice.disposition !== 'accepted') continue;
    const paid = paidByInvoice.get(invoice) ?? 0n;
    const allocated = paid < invoice.amount ? paid : invoice.amount;
    const outstanding = checkedSubtract(invoice.amount, allocated);
    const excess = paid > invoice.amount ? checkedSubtract(paid, invoice.amount) : 0n;
    const status = dueStatus(invoice, outstanding, cutoff);

    if (invoice.dueDate === null && outstanding > 0n) {
      unknownDueDiagnostics.push(
        unknownDueDiagnostic(
          invoice.kind,
          invoice.file,
          invoice.sourceRow,
          invoice.recordId,
          [invoice.documentRef],
        ),
      );
    }

    settlements.push({
      invoice,
      paidPaisa: paid,
      allocatedPaisa: allocated,
      outstandingPaisa: outstanding,
      excessPaisa: excess,
      status,
    });
  }

  return { settlements, excessDiagnostics, unknownDueDiagnostics };
}
