import { transactionFileOrder } from './constants';
import { codeUnitCompare } from './diagnostics';
import { freightFindingId } from './findingIds';
import type { TaintTracker } from './identity';
import { checkedAdd, serializePaisa } from './money';
import type { InvoiceSettlement } from './payments';
import type { ParsedJob } from './parseJobs';
import type { ParsedTransaction } from './parseTransactions';
import type {
  FindingCode,
  FindingEntityType,
  FindingSeverity,
  FreightFinding,
  FreightFindingEvidence,
  FreightJobResult,
  InvoiceDueStatus,
  PaisaString,
  RuleId,
} from './types';

export interface BuildFreightFindingsInput {
  jobs: readonly ParsedJob[];
  transactions: readonly ParsedTransaction[];
  settlements: readonly InvoiceSettlement[];
  jobResults: readonly FreightJobResult[];
  taint: TaintTracker;
}

function formatPkr(value: bigint): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = (absolute / 100n).toString();
  let grouped = '';
  for (let index = 0; index < whole.length; index += 1) {
    if (index > 0 && (whole.length - index) % 3 === 0) grouped += ',';
    grouped += whole[index];
  }
  return `${negative ? '-' : ''}${grouped}.${(absolute % 100n).toString().padStart(2, '0')}`;
}

function bySourceRow(
  left: { sourceRow: number },
  right: { sourceRow: number },
): number {
  return left.sourceRow - right.sourceRow;
}

function jobEvidence(job: ParsedJob, amount: bigint): FreightFindingEvidence {
  return {
    file: 'jobs.csv',
    sourceRow: job.sourceRow,
    recordId: job.jobId,
    reference: job.jobId,
    amountPaisa: serializePaisa(amount),
  };
}

function transactionEvidence(
  transaction: ParsedTransaction,
  amount: bigint = transaction.amount,
): FreightFindingEvidence {
  return {
    file: transaction.file,
    sourceRow: transaction.sourceRow,
    recordId: transaction.recordId,
    reference: transaction.documentRef,
    amountPaisa: serializePaisa(amount),
  };
}

interface FindingSpec {
  ruleId: RuleId;
  code: FindingCode;
  jobId: string;
  entityType: FindingEntityType;
  entityId: string;
  exposurePaisa: PaisaString | null;
  dueStatus: InvoiceDueStatus | null;
  severity: FindingSeverity;
  nextAction: string;
  explanation: string;
  evidence: readonly FreightFindingEvidence[];
  provisional: boolean;
}

function makeFinding(spec: FindingSpec): FreightFinding {
  return {
    stableId: freightFindingId({
      ruleId: spec.ruleId,
      jobId: spec.jobId,
      entityType: spec.entityType,
      entityId: spec.entityId,
    }),
    ruleId: spec.ruleId,
    code: spec.code,
    jobId: spec.jobId,
    entityType: spec.entityType,
    entityId: spec.entityId,
    exposurePaisa: spec.exposurePaisa,
    dueStatus: spec.dueStatus,
    severity: spec.severity,
    status: 'CANDIDATE',
    provisional: spec.provisional,
    nextAction: spec.nextAction,
    explanation: spec.explanation,
    evidence: spec.evidence.slice(),
  };
}

function acceptedInvoices(
  settlements: readonly InvoiceSettlement[],
  kind: ParsedTransaction['kind'],
): InvoiceSettlement[] {
  return settlements
    .filter(
      (settlement) =>
        settlement.invoice.kind === kind &&
        settlement.invoice.transactionType === 'INVOICE' &&
        settlement.invoice.disposition === 'accepted',
    )
    .sort((left, right) => bySourceRow(left.invoice, right.invoice));
}

function receiptsForInvoice(
  transactions: readonly ParsedTransaction[],
  invoice: ParsedTransaction,
): ParsedTransaction[] {
  return transactions
    .filter(
      (transaction) =>
        transaction.kind === 'customer' &&
        transaction.transactionType === 'RECEIPT' &&
        transaction.disposition === 'accepted' &&
        transaction.jobId === invoice.jobId &&
        transaction.counterpartyId === invoice.counterpartyId &&
        transaction.relatedInvoiceRef === invoice.documentRef,
    )
    .sort(bySourceRow);
}

function primarySourceRow(finding: FreightFinding): number {
  return finding.evidence.length > 0 ? finding.evidence[0].sourceRow : Number.MAX_SAFE_INTEGER;
}

function compareFindings(left: FreightFinding, right: FreightFinding): number {
  const rule = codeUnitCompare(left.ruleId, right.ruleId);
  if (rule !== 0) return rule;
  const row = primarySourceRow(left) - primarySourceRow(right);
  if (row !== 0) return row;
  const entity = codeUnitCompare(left.entityId, right.entityId);
  if (entity !== 0) return entity;
  const leftEvidence = left.evidence[0];
  const rightEvidence = right.evidence[0];
  if (leftEvidence !== undefined && rightEvidence !== undefined) {
    const file = transactionFileOrder(leftEvidence.file) - transactionFileOrder(rightEvidence.file);
    if (file !== 0) return file;
    const sourceRow = leftEvidence.sourceRow - rightEvidence.sourceRow;
    if (sourceRow !== 0) return sourceRow;
  }
  return codeUnitCompare(left.stableId, right.stableId);
}

export function buildFreightFindings(input: BuildFreightFindingsInput): FreightFinding[] {
  const findings: FreightFinding[] = [];
  const acceptedJobs = input.jobs.filter((job) => job.disposition === 'accepted');
  const resultsById = new Map(input.jobResults.map((result) => [result.jobId, result]));
  const customerInvoices = acceptedInvoices(input.settlements, 'customer');
  const supplierInvoices = acceptedInvoices(input.settlements, 'supplier');

  for (const job of acceptedJobs) {
    const result = resultsById.get(job.jobId);
    if (result === undefined) continue;
    if (result.status !== 'BILLABLE' && result.status !== 'CLOSED') continue;
    if (job.expectedRevenue === null || result.reliability.revenue !== 'RELIABLE') continue;

    const recordedRevenue = BigInt(result.recordedRevenuePaisa);
    const exposure = job.expectedRevenue - recordedRevenue;
    if (exposure <= 0n) continue;

    const invoices = customerInvoices.filter(
      (settlement) => settlement.invoice.jobId === job.jobId,
    );
    findings.push(
      makeFinding({
        ruleId: 'R01',
        code: 'UNDERBILLING',
        jobId: job.jobId,
        entityType: 'JOB',
        entityId: job.jobId,
        exposurePaisa: serializePaisa(exposure),
        dueStatus: null,
        severity: 'WARNING',
        nextAction: 'Review the approved quote and issued invoices before correcting the bill.',
        explanation:
          `Approved revenue for ${job.jobId} is PKR ${formatPkr(job.expectedRevenue)} ` +
          `but issued invoices total PKR ${formatPkr(recordedRevenue)}, ` +
          `leaving ${formatPkr(exposure)} unbilled.`,
        evidence: [
          jobEvidence(job, job.expectedRevenue),
          ...invoices.map((settlement) => transactionEvidence(settlement.invoice)),
        ],
        provisional: false,
      }),
    );
  }

  for (const job of acceptedJobs) {
    const result = resultsById.get(job.jobId);
    if (result === undefined) continue;
    if (
      job.expectedCost === null ||
      result.reliability.baseline !== 'RELIABLE' ||
      result.reliability.cost === 'UNKNOWN' ||
      input.taint.costJobs.has(job.jobId)
    ) {
      continue;
    }

    const recordedCost = BigInt(result.recordedDirectCostPaisa);
    const exposure = recordedCost - job.expectedCost;
    if (exposure <= 0n) continue;

    const provisional = !job.costComplete;
    const invoices = supplierInvoices.filter(
      (settlement) => settlement.invoice.jobId === job.jobId,
    );
    findings.push(
      makeFinding({
        ruleId: 'R02',
        code: 'EXCESS_SUPPLIER_COST',
        jobId: job.jobId,
        entityType: 'JOB',
        entityId: job.jobId,
        exposurePaisa: serializePaisa(exposure),
        dueStatus: null,
        severity: 'WARNING',
        nextAction: provisional
          ? 'Treat this as provisional until the remaining supplier costs are supplied; then verify charges.'
          : 'Verify supplier charges against the approved cost before approving payment.',
        explanation:
          `Recorded supplier costs for ${job.jobId} are PKR ${formatPkr(recordedCost)} ` +
          `against an approved cost of PKR ${formatPkr(job.expectedCost)}, ` +
          `a difference of ${formatPkr(exposure)}.` +
          (provisional ? ' The remaining costs have not been supplied.' : ''),
        evidence: [
          jobEvidence(job, job.expectedCost),
          ...invoices.map((settlement) => transactionEvidence(settlement.invoice)),
        ],
        provisional,
      }),
    );
  }

  for (const settlement of customerInvoices) {
    const invoice = settlement.invoice;
    if (settlement.outstandingPaisa <= 0n) continue;
    const result = resultsById.get(invoice.jobId);
    if (result === undefined || result.reliability.receivables !== 'RELIABLE') continue;

    const receipts = receiptsForInvoice(input.transactions, invoice);
    const dueStatus = settlement.status;
    findings.push(
      makeFinding({
        ruleId: 'R03',
        code: 'OUTSTANDING_RECEIVABLE',
        jobId: invoice.jobId,
        entityType: 'CUSTOMER_INVOICE',
        entityId: invoice.documentRef,
        exposurePaisa: serializePaisa(settlement.outstandingPaisa),
        dueStatus,
        severity: 'WARNING',
        nextAction:
          dueStatus === 'UNKNOWN_DUE_DATE'
            ? 'Confirm a due date, then follow up on the unpaid invoice balance.'
            : 'Follow up on the unpaid invoice balance using the recorded due status.',
        explanation: `Invoice ${invoice.documentRef} for ${invoice.jobId} still has ${formatPkr(settlement.outstandingPaisa)} outstanding.`,
        evidence: [
          transactionEvidence(invoice),
          ...receipts.map((receipt) => transactionEvidence(receipt)),
        ],
        provisional: false,
      }),
    );
  }

  for (const settlement of supplierInvoices) {
    const invoice = settlement.invoice;
    if (
      invoice.reimbursable !== true ||
      invoice.approvedRecovery === null ||
      invoice.approvedRecovery <= 0n ||
      invoice.chargeRef === null
    ) {
      continue;
    }
    const result = resultsById.get(invoice.jobId);
    if (result === undefined || result.reliability.revenue !== 'RELIABLE') continue;

    const linked = customerInvoices.filter(
      (candidate) =>
        candidate.invoice.jobId === invoice.jobId &&
        candidate.invoice.chargeRef === invoice.chargeRef,
    );
    let linkedBillingTotal = 0n;
    for (const candidate of linked) {
      linkedBillingTotal = checkedAdd(linkedBillingTotal, candidate.invoice.amount);
    }
    const exposure = invoice.approvedRecovery - linkedBillingTotal;
    if (exposure <= 0n) continue;

    findings.push(
      makeFinding({
        ruleId: 'R04',
        code: 'UNBILLED_REIMBURSEMENT',
        jobId: invoice.jobId,
        entityType: 'REIMBURSEMENT_CHARGE',
        entityId: invoice.chargeRef,
        exposurePaisa: serializePaisa(exposure),
        dueStatus: null,
        severity: 'WARNING',
        nextAction: 'Verify billing eligibility, then raise the missing customer charge if approved.',
        explanation:
          `Approved recovery ${invoice.chargeRef} on job ${invoice.jobId} is ` +
          `PKR ${formatPkr(invoice.approvedRecovery)}, but linked billing is ` +
          `PKR ${formatPkr(linkedBillingTotal)}, leaving ${formatPkr(exposure)} unbilled.`,
        evidence: [
          transactionEvidence(invoice, invoice.approvedRecovery),
          ...linked.map((candidate) => transactionEvidence(candidate.invoice)),
        ],
        provisional: false,
      }),
    );
  }

  const ambiguousGroups = new Map<string, ParsedTransaction[]>();
  for (const transaction of input.transactions) {
    if (
      transaction.kind !== 'supplier' ||
      transaction.transactionType !== 'INVOICE' ||
      transaction.disposition !== 'rejected'
    ) {
      continue;
    }
    const ambiguous = transaction.diagnostics.some(
      (diagnostic) => diagnostic.code === 'AMBIGUOUS_INVOICE_ID' && diagnostic.field === 'document_ref',
    );
    if (!ambiguous) continue;

    const key = `${transaction.counterpartyId}\u001f${transaction.documentRef}`;
    const group = ambiguousGroups.get(key);
    if (group === undefined) ambiguousGroups.set(key, [transaction]);
    else group.push(transaction);
  }

  for (const group of ambiguousGroups.values()) {
    if (new Set(group.map((transaction) => transaction.recordId)).size < 2) continue;
    const candidates = group.slice().sort(bySourceRow);
    const first = candidates[0];
    const amounts = candidates.map((transaction) => transaction.amount);
    const formatted = amounts.map((amount) => `PKR ${formatPkr(amount)}`);
    const totals =
      formatted.length === 2
        ? `${formatted[0]} and ${formatted[1]}`
        : `${formatted.slice(0, -1).join(', ')} and ${formatted[formatted.length - 1]}`;
    const countText = formatted.length === 2 ? 'two' : String(formatted.length);

    findings.push(
      makeFinding({
        ruleId: 'R05',
        code: 'DUPLICATE_SUPPLIER_INVOICE',
        jobId: first.jobId,
        entityType: 'SUPPLIER_INVOICE_GROUP',
        entityId: first.documentRef,
        exposurePaisa: null,
        dueStatus: null,
        severity: 'ERROR',
        nextAction: 'Manually compare the original supplier invoices before deciding which charge is valid.',
        explanation:
          `Supplier document ${first.documentRef} on job ${first.jobId} appears with ` +
          `${countText} totals, ${totals}; no amount is confirmed.`,
        evidence: candidates.map((transaction) => transactionEvidence(transaction)),
        provisional: false,
      }),
    );
  }

  for (const job of acceptedJobs) {
    const result = resultsById.get(job.jobId);
    if (result === undefined) continue;
    const recordedGrossProfit = BigInt(result.recordedGrossProfitPaisa);
    if (recordedGrossProfit >= 0n) continue;
    if (
      result.reliability.revenue === 'UNKNOWN' ||
      result.reliability.cost === 'UNKNOWN' ||
      input.taint.revenueJobs.has(job.jobId) ||
      input.taint.costJobs.has(job.jobId)
    ) {
      continue;
    }

    const exposure = -recordedGrossProfit;
    findings.push(
      makeFinding({
        ruleId: 'R06',
        code: 'NEGATIVE_JOB_MARGIN',
        jobId: job.jobId,
        entityType: 'JOB',
        entityId: job.jobId,
        exposurePaisa: serializePaisa(exposure),
        dueStatus: null,
        severity: 'WARNING',
        nextAction: 'Investigate the recorded loss by comparing billed revenue with supplier charges.',
        explanation:
          `Job ${job.jobId} recorded a loss of ${formatPkr(exposure)} because billed revenue was ` +
          `PKR ${formatPkr(BigInt(result.recordedRevenuePaisa))} and supplier charges were ` +
          `PKR ${formatPkr(BigInt(result.recordedDirectCostPaisa))}.`,
        evidence: [
          ...customerInvoices
            .filter((settlement) => settlement.invoice.jobId === job.jobId)
            .map((settlement) => transactionEvidence(settlement.invoice)),
          ...supplierInvoices
            .filter((settlement) => settlement.invoice.jobId === job.jobId)
            .map((settlement) => transactionEvidence(settlement.invoice)),
        ],
        provisional: !job.revenueComplete || !job.costComplete,
      }),
    );
  }

  return findings.sort(compareFindings);
}
