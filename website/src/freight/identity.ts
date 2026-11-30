import { transactionLabel, type FreightTransactionKind } from './constants';
import { createDiagnostic, type DiagnosticGroup, type OrderedDiagnostic } from './diagnostics';
import type { ParsedJob } from './parseJobs';
import type { ParsedTransaction } from './parseTransactions';

export class TaintTracker {
  readonly revenueJobs = new Set<string>();
  readonly receivablesJobs = new Set<string>();
  readonly costJobs = new Set<string>();
  readonly payablesJobs = new Set<string>();
  readonly customerInvoiceRefs = new Map<string, Set<string>>();
  readonly supplierInvoiceRefs = new Map<string, Set<string>>();
  unattributable = false;

  markUnattributable(): void {
    this.unattributable = true;
  }

  taint(transaction: ParsedTransaction): void {
    if (transaction.jobId.length === 0) {
      this.unattributable = true;
      return;
    }

    const isInvoice = transaction.transactionType === 'INVOICE';
    if (transaction.kind === 'customer') {
      if (isInvoice) this.revenueJobs.add(transaction.jobId);
      this.receivablesJobs.add(transaction.jobId);
    } else {
      if (isInvoice) this.costJobs.add(transaction.jobId);
      this.payablesJobs.add(transaction.jobId);
    }
    this.addCoverageRef(transaction);
  }

  addCoverageRef(transaction: ParsedTransaction): void {
    if (transaction.transactionType !== 'INVOICE' || transaction.jobId.length === 0) return;
    const target = transaction.kind === 'customer' ? this.customerInvoiceRefs : this.supplierInvoiceRefs;
    const existing = target.get(transaction.jobId);
    if (existing === undefined) {
      target.set(transaction.jobId, new Set([transaction.documentRef]));
    } else {
      existing.add(transaction.documentRef);
    }
  }
}

function groupFor(transaction: ParsedTransaction): DiagnosticGroup {
  return transaction.kind === 'customer' ? 'customer' : 'supplier';
}

function isPayment(transaction: ParsedTransaction): boolean {
  return transaction.kind === 'customer'
    ? transaction.transactionType === 'RECEIPT'
    : transaction.transactionType === 'PAYMENT';
}

function identityKey(left: string, right: string): string {
  return `${left}\u001f${right}`;
}

export function quarantine(
  transaction: ParsedTransaction,
  diagnostic: OrderedDiagnostic,
  taint: TaintTracker,
): boolean {
  if (transaction.disposition !== 'accepted') return false;
  transaction.disposition = 'rejected';
  transaction.diagnostics.push(diagnostic);
  taint.taint(transaction);
  return true;
}

function quarantineUnattributable(
  transaction: ParsedTransaction,
  diagnostic: OrderedDiagnostic,
  taint: TaintTracker,
): void {
  if (transaction.disposition !== 'accepted') return;
  transaction.disposition = 'rejected';
  transaction.diagnostics.push(diagnostic);
  taint.markUnattributable();
}

function checkCustomerMismatch(
  transactions: readonly ParsedTransaction[],
  jobsById: ReadonlyMap<string, ParsedJob>,
  taint: TaintTracker,
): void {
  for (const transaction of transactions) {
    if (transaction.kind !== 'customer' || transaction.disposition !== 'accepted') continue;
    const job = jobsById.get(transaction.jobId);
    if (job === undefined || job.customerId === transaction.counterpartyId) continue;

    quarantineUnattributable(
      transaction,
      createDiagnostic({
        code: 'CUSTOMER_MISMATCH',
        file: transaction.file,
        sourceRow: transaction.sourceRow,
        recordId: transaction.recordId,
        field: 'customer_id',
        message: `${transactionLabel(transaction.kind, transaction.transactionType)} customer does not match the job customer, so the row is quarantined.`,
        affectedReferences: [transaction.jobId, transaction.relatedInvoiceRef ?? transaction.documentRef],
        group: 'customer',
      }),
      taint,
    );
  }
}

function checkInvoiceAmbiguity(
  kind: FreightTransactionKind,
  transactions: readonly ParsedTransaction[],
  taint: TaintTracker,
): void {
  const groups = new Map<string, ParsedTransaction[]>();
  for (const transaction of transactions) {
    if (
      transaction.kind !== kind ||
      transaction.transactionType !== 'INVOICE' ||
      transaction.disposition !== 'accepted'
    ) {
      continue;
    }
    const key = identityKey(transaction.counterpartyId, transaction.documentRef);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [transaction]);
    else group.push(transaction);
  }

  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const first = group[0];
    const references = [first.counterpartyId, first.documentRef];
    const label = transactionLabel(kind, 'INVOICE');

    for (const invoice of group) {
      quarantine(
        invoice,
        createDiagnostic({
          code: 'AMBIGUOUS_INVOICE_ID',
          file: invoice.file,
          sourceRow: invoice.sourceRow,
          recordId: invoice.recordId,
          field: 'document_ref',
          message: `${label} identity has more than one candidate; all candidates are quarantined.`,
          affectedReferences: references,
          group: groupFor(invoice),
        }),
        taint,
      );
    }

    const documentRefs = new Set(group.map((invoice) => invoice.documentRef));
    for (const payment of transactions) {
      if (
        payment.kind !== kind ||
        !isPayment(payment) ||
        payment.disposition !== 'accepted' ||
        payment.counterpartyId !== first.counterpartyId ||
        payment.relatedInvoiceRef === null ||
        !documentRefs.has(payment.relatedInvoiceRef)
      ) {
        continue;
      }
      quarantine(
        payment,
        createDiagnostic({
          code: 'AMBIGUOUS_INVOICE_ID',
          file: payment.file,
          sourceRow: payment.sourceRow,
          recordId: payment.recordId,
          field: 'related_invoice_ref',
          message: `${transactionLabel(payment.kind, payment.transactionType)} references an ambiguous ${kind === 'customer' ? 'customer' : 'supplier'} invoice group and is quarantined.`,
          affectedReferences: references,
          group: groupFor(payment),
        }),
        taint,
      );
    }
  }
}

function checkPaymentAmbiguity(
  kind: FreightTransactionKind,
  transactions: readonly ParsedTransaction[],
  taint: TaintTracker,
): void {
  const groups = new Map<string, ParsedTransaction[]>();
  for (const transaction of transactions) {
    if (transaction.kind !== kind || !isPayment(transaction) || transaction.disposition !== 'accepted') {
      continue;
    }
    const key = identityKey(transaction.counterpartyId, transaction.documentRef);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [transaction]);
    else group.push(transaction);
  }

  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const first = group[0];
    const references = [first.counterpartyId, first.documentRef];
    const label = kind === 'customer' ? 'Customer receipt' : 'Supplier payment';

    for (const payment of group) {
      quarantine(
        payment,
        createDiagnostic({
          code: 'AMBIGUOUS_PAYMENT_ID',
          file: payment.file,
          sourceRow: payment.sourceRow,
          recordId: payment.recordId,
          field: 'document_ref',
          message: `${label} identity has more than one candidate; all candidates are quarantined.`,
          affectedReferences: references,
          group: groupFor(payment),
        }),
        taint,
      );
    }
  }
}

function checkReimbursementCollisions(
  transactions: readonly ParsedTransaction[],
  taint: TaintTracker,
): void {
  const groups = new Map<string, ParsedTransaction[]>();
  for (const transaction of transactions) {
    if (
      transaction.kind !== 'supplier' ||
      transaction.transactionType !== 'INVOICE' ||
      transaction.chargeRef === null ||
      transaction.disposition !== 'accepted'
    ) {
      continue;
    }
    const key = identityKey(transaction.jobId, transaction.chargeRef);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [transaction]);
    else group.push(transaction);
  }

  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const first = group[0];
    const chargeRef = first.chargeRef ?? '';
    const references = [first.jobId, chargeRef];

    for (const invoice of group) {
      quarantine(
        invoice,
        createDiagnostic({
          code: 'AMBIGUOUS_CHARGE_REF',
          file: invoice.file,
          sourceRow: invoice.sourceRow,
          recordId: invoice.recordId,
          field: 'charge_ref',
          message: 'Reimbursement charge identity has more than one candidate; all candidates are quarantined.',
          affectedReferences: references,
          group: 'supplier',
        }),
        taint,
      );
    }

    const documentRefs = new Set(group.map((invoice) => invoice.documentRef));
    for (const payment of transactions) {
      if (
        payment.kind !== 'supplier' ||
        payment.transactionType !== 'PAYMENT' ||
        payment.disposition !== 'accepted' ||
        payment.jobId !== first.jobId ||
        payment.relatedInvoiceRef === null ||
        !documentRefs.has(payment.relatedInvoiceRef)
      ) {
        continue;
      }
      quarantine(
        payment,
        createDiagnostic({
          code: 'AMBIGUOUS_CHARGE_REF',
          file: payment.file,
          sourceRow: payment.sourceRow,
          recordId: payment.recordId,
          field: 'related_invoice_ref',
          message: 'Payment references an ambiguous reimbursement charge and is quarantined.',
          affectedReferences: references,
          group: 'supplier',
        }),
        taint,
      );
    }
  }
}

function checkUnlinkedCustomerCharges(transactions: readonly ParsedTransaction[]): void {
  for (const invoice of transactions) {
    if (
      invoice.kind !== 'customer' ||
      invoice.transactionType !== 'INVOICE' ||
      invoice.chargeRef === null ||
      invoice.disposition !== 'accepted'
    ) {
      continue;
    }
    const linked = transactions.some(
      (candidate) =>
        candidate.kind === 'supplier' &&
        candidate.transactionType === 'INVOICE' &&
        candidate.reimbursable === true &&
        candidate.disposition === 'accepted' &&
        candidate.jobId === invoice.jobId &&
        candidate.chargeRef === invoice.chargeRef,
    );
    if (linked) continue;

    invoice.diagnostics.push(
      createDiagnostic({
        code: 'UNLINKED_CHARGE_REF',
        file: invoice.file,
        sourceRow: invoice.sourceRow,
        recordId: invoice.recordId,
        field: 'charge_ref',
        message: 'Customer charge has no accepted approved recovery; billing is retained but recovery is not linked.',
        affectedReferences: [invoice.documentRef, invoice.chargeRef],
        group: 'customer',
      }),
    );
  }
}

export function applyIdentityChecks(
  transactions: readonly ParsedTransaction[],
  jobsById: ReadonlyMap<string, ParsedJob>,
  taint: TaintTracker,
): void {
  checkCustomerMismatch(transactions, jobsById, taint);
  checkInvoiceAmbiguity('customer', transactions, taint);
  checkInvoiceAmbiguity('supplier', transactions, taint);
  checkPaymentAmbiguity('customer', transactions, taint);
  checkPaymentAmbiguity('supplier', transactions, taint);
  checkReimbursementCollisions(transactions, taint);
  checkUnlinkedCustomerCharges(transactions);
}
