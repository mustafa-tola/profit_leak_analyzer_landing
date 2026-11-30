export type PaisaString = string;
export type IsoDateString = string;

export type FreightFileKey = 'jobs' | 'customerTransactions' | 'supplierTransactions';
export type FreightFileName = 'jobs.csv' | 'customer_transactions.csv' | 'supplier_transactions.csv';

export interface FreightInputFiles {
  jobs: Uint8Array | null;
  customerTransactions: Uint8Array | null;
  supplierTransactions: Uint8Array | null;
}

export interface AnalyzeFreightInput {
  cutoff: IsoDateString;
  files: FreightInputFiles;
  schemaVersion?: string;
  ruleVersion?: string;
}

export type DiagnosticSeverity = 'BLOCK' | 'ERROR' | 'WARNING' | 'INFO';

export type DiagnosticCode =
  | 'FILE_MISSING'
  | 'FILE_LIMIT_EXCEEDED'
  | 'INVALID_ENCODING'
  | 'INVALID_CSV'
  | 'INVALID_HEADER'
  | 'MISSING_PRIMARY_KEY'
  | 'DUPLICATE_JOB_ID'
  | 'REQUIRED_FIELD_MISSING'
  | 'INVALID_DATE'
  | 'INVALID_AMOUNT'
  | 'INVALID_ENUM'
  | 'INVALID_TEXT'
  | 'INVALID_CONDITIONAL_FIELD'
  | 'INVALID_DUE_DATE'
  | 'UNKNOWN_JOB'
  | 'CUSTOMER_MISMATCH'
  | 'CONFLICTING_RECORD_ID'
  | 'AMBIGUOUS_INVOICE_ID'
  | 'AMBIGUOUS_PAYMENT_ID'
  | 'AMBIGUOUS_CHARGE_REF'
  | 'UNMATCHED_PAYMENT'
  | 'PAYMENT_BEFORE_INVOICE'
  | 'DUPLICATE_IMPORT'
  | 'FUTURE_EXCLUDED'
  | 'UNKNOWN_DUE_DATE'
  | 'UNKNOWN_BASELINE'
  | 'INCOMPLETE_COVERAGE'
  | 'UNLINKED_CHARGE_REF'
  | 'EXCESS_PAYMENT';

export interface FreightDiagnostic {
  code: DiagnosticCode;
  severity: DiagnosticSeverity;
  file: FreightFileName | 'INPUT';
  sourceRow: number | null;
  recordId?: string;
  jobId?: string;
  field: string | null;
  message: string;
  affectedReferences: string[];
}

export interface FreightRowCounts {
  accepted: number;
  rejected: number;
  duplicateSuppressed: number;
  futureExcluded: number;
}

export type FreightRowCountsByFile = Record<FreightFileKey, FreightRowCounts>;

export type RunStatus = 'COMPLETE' | 'PARTIAL_DATA';

export type ReliabilityValue = 'RELIABLE' | 'PARTIAL' | 'UNKNOWN';

export interface FreightReliability {
  revenue: ReliabilityValue;
  cost: ReliabilityValue;
  receivables: ReliabilityValue;
  payables: ReliabilityValue;
  baseline: ReliabilityValue;
}

export type FreightJobStatus = 'OPEN' | 'BILLABLE' | 'CLOSED';

export interface FreightJobResult {
  jobId: string;
  status: FreightJobStatus;
  expectedRevenuePaisa: PaisaString | null;
  expectedCostPaisa: PaisaString | null;
  expectedGrossProfitPaisa: PaisaString | null;
  recordedRevenuePaisa: PaisaString;
  recordedDirectCostPaisa: PaisaString;
  recordedGrossProfitPaisa: PaisaString;
  signedVariancePaisa: PaisaString | null;
  adverseVariancePaisa: PaisaString | null;
  favourableVariancePaisa: PaisaString | null;
  grossMarginPercent: string | null;
  receivablesPaisa: PaisaString;
  payablesPaisa: PaisaString;
  comparable: boolean;
  provisional: boolean;
  reliability: FreightReliability;
}

export type InvoiceDueStatus = 'SETTLED' | 'OVERDUE' | 'NOT_DUE' | 'DUE_TODAY' | 'UNKNOWN_DUE_DATE';

export interface FreightInvoiceBalance {
  file: FreightFileName;
  recordId: string;
  jobId: string;
  counterpartyId: string;
  documentRef: string;
  amountPaisa: PaisaString;
  paidPaisa: PaisaString;
  allocatedPaisa: PaisaString;
  outstandingPaisa: PaisaString;
  excessPaisa: PaisaString;
  dueDate: IsoDateString | null;
  status: InvoiceDueStatus;
  chargeRef: string | null;
  reimbursable: boolean;
  approvedRecoveryPaisa: PaisaString | null;
}

export interface FreightDashboard {
  jobCount: number;
  comparableJobCount: number;
  recordedRevenuePaisa: PaisaString;
  recordedDirectCostPaisa: PaisaString;
  recordedGrossProfitPaisa: PaisaString;
  expectedGrossProfitComparablePaisa: PaisaString;
  recordedGrossProfitComparablePaisa: PaisaString;
  netVarianceComparablePaisa: PaisaString;
  grossAdverseVarianceComparablePaisa: PaisaString;
  favourableVarianceComparablePaisa: PaisaString;
  receivablesPaisa: PaisaString;
  payablesPaisa: PaisaString;
  excessCustomerPaymentsPaisa: PaisaString;
  excessSupplierPaymentsPaisa: PaisaString;
  findingCount: number;
  diagnosticCount: number;
}

export interface FreightRunResultBase {
  status: RunStatus;
  cutoff: IsoDateString;
  schemaVersion: string;
  ruleVersion: string;
  rowCounts: FreightRowCountsByFile;
  dashboard: FreightDashboard;
  jobs: readonly FreightJobResult[];
  invoiceBalances: readonly FreightInvoiceBalance[];
  diagnostics: readonly FreightDiagnostic[];
}

export type RuleId = 'R01' | 'R02' | 'R03' | 'R04' | 'R05' | 'R06';

export type FindingCode =
  | 'UNDERBILLING'
  | 'EXCESS_SUPPLIER_COST'
  | 'OUTSTANDING_RECEIVABLE'
  | 'UNBILLED_REIMBURSEMENT'
  | 'DUPLICATE_SUPPLIER_INVOICE'
  | 'NEGATIVE_JOB_MARGIN';

export type FindingEntityType =
  | 'JOB'
  | 'CUSTOMER_INVOICE'
  | 'REIMBURSEMENT_CHARGE'
  | 'SUPPLIER_INVOICE_GROUP';

export type FindingSeverity = 'WARNING' | 'ERROR';

export type FindingStatus = 'CANDIDATE';

export interface FreightFindingEvidence {
  file: FreightFileName;
  sourceRow: number;
  recordId: string;
  reference: string;
  amountPaisa: PaisaString;
}

export interface FreightFinding {
  stableId: string;
  ruleId: RuleId;
  code: FindingCode;
  jobId: string;
  entityType: FindingEntityType;
  entityId: string;
  exposurePaisa: PaisaString | null;
  dueStatus: InvoiceDueStatus | null;
  severity: FindingSeverity;
  status: FindingStatus;
  provisional: boolean;
  nextAction: string;
  explanation: string;
  evidence: readonly FreightFindingEvidence[];
}

export interface FreightFingerprint {
  algorithm: 'fnv1a64-over-sorted-canonical-rows-v1';
  value: string;
  sourceDataRowCount: number;
}

export interface FreightSourceFile {
  key: FreightFileKey;
  fileName: FreightFileName;
}

export interface FreightJobOrigin {
  jobId: string;
  file: 'jobs.csv';
  sourceRow: number;
  origin: string;
  destination: string;
}

export interface FreightRunResult extends FreightRunResultBase {
  fingerprint: FreightFingerprint;
  findings: readonly FreightFinding[];
  runId: string;
  analysisCutoff: IsoDateString;
  sourceFiles: readonly FreightSourceFile[];
  jobOrigins: readonly FreightJobOrigin[];
}

export type FreightSlice2Result = FreightRunResult;

export type FreightExportName = 'summary' | 'jobs' | 'findings' | 'diagnostics' | 'invoiceBalances';

export interface FreightExport {
  name: FreightExportName;
  fileName: string;
  csv: string;
}

export interface FreightBlockedResult {
  status: 'BLOCKED';
  diagnostics: readonly FreightDiagnostic[];
}

export type FreightAnalysisOutcome = FreightBlockedResult | FreightRunResult;
