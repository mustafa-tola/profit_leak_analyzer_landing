import { transactionFileOrder } from './constants';
import { serializePaisa } from './money';
import type { InvoiceSettlement } from './payments';
import type { FreightInvoiceBalance } from './types';

export function buildInvoiceBalances(
  settlements: readonly InvoiceSettlement[],
): FreightInvoiceBalance[] {
  const ordered = settlements.slice().sort((left, right) => {
    const fileOrder = transactionFileOrder(left.invoice.file) - transactionFileOrder(right.invoice.file);
    if (fileOrder !== 0) return fileOrder;
    return left.invoice.sourceRow - right.invoice.sourceRow;
  });

  return ordered.map((settlement) => {
    const invoice = settlement.invoice;
    const customer = invoice.kind === 'customer';
    const reimbursable = customer ? invoice.chargeRef !== null : invoice.reimbursable === true;
    const approvedRecoveryPaisa =
      !customer && reimbursable && invoice.approvedRecovery !== null
        ? serializePaisa(invoice.approvedRecovery)
        : null;

    return {
      file: invoice.file,
      recordId: invoice.recordId,
      jobId: invoice.jobId,
      counterpartyId: invoice.counterpartyId,
      documentRef: invoice.documentRef,
      amountPaisa: serializePaisa(invoice.amount),
      paidPaisa: serializePaisa(settlement.paidPaisa),
      allocatedPaisa: serializePaisa(settlement.allocatedPaisa),
      outstandingPaisa: serializePaisa(settlement.outstandingPaisa),
      excessPaisa: serializePaisa(settlement.excessPaisa),
      dueDate: invoice.dueDate,
      status: settlement.status,
      chargeRef: invoice.chargeRef,
      reimbursable,
      approvedRecoveryPaisa,
    };
  });
}
