import type {
  FreightDiagnostic,
  FreightExport,
  FreightExportName,
  FreightFinding,
  FreightInvoiceBalance,
  FreightJobResult,
  FreightRunResult,
  PaisaString,
} from './types';

const EXPORT_ORDER: readonly FreightExportName[] = [
  'summary',
  'jobs',
  'findings',
  'diagnostics',
  'invoiceBalances',
];

const EXPORT_FILE_NAMES: Record<FreightExportName, string> = {
  summary: 'freight_summary.csv',
  jobs: 'freight_jobs.csv',
  findings: 'freight_findings.csv',
  diagnostics: 'freight_diagnostics.csv',
  invoiceBalances: 'freight_invoice_balances.csv',
};

const SUMMARY_HEADER = 'metric,value_PKR,value_text';
const JOBS_HEADER =
  'job_id,status,origin,destination,expected_revenue_PKR,expected_cost_PKR,' +
  'expected_gross_profit_PKR,recorded_revenue_PKR,recorded_direct_cost_PKR,' +
  'recorded_gross_profit_PKR,signed_variance_PKR,adverse_variance_PKR,' +
  'favourable_variance_PKR,gross_margin_percent,receivables_PKR,payables_PKR,' +
  'comparable,provisional,revenue_reliability,cost_reliability,' +
  'receivables_reliability,payables_reliability,baseline_reliability';
const FINDINGS_HEADER =
  'finding_id,rule_id,code,job_id,entity_type,entity_id,exposure_PKR,due_status,' +
  'severity,status,provisional,next_action,explanation,evidence_count,evidence_json';
const DIAGNOSTICS_HEADER =
  'code,severity,file,source_row,record_id,job_id,field,message,affected_references_json';
const INVOICE_BALANCES_HEADER =
  'file,record_id,job_id,counterparty_id,document_ref,amount_PKR,paid_PKR,' +
  'allocated_PKR,outstanding_PKR,excess_PKR,due_date,due_status,charge_ref,' +
  'reimbursable,approved_recovery_PKR';

export function escapeFreightCsvText(value: string | null | undefined): string {
  if (value === null || value === undefined) return '';

  let text = value;
  const first = text.charAt(0);
  if (
    first === '=' ||
    first === '+' ||
    first === '-' ||
    first === '@' ||
    /[\t\r\n]/.test(text)
  ) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function formatFreightPkrCell(
  value: PaisaString | bigint | null | undefined,
): string {
  if (value === null || value === undefined) return '';
  const paisa = typeof value === 'bigint' ? value : BigInt(value);
  const negative = paisa < 0n;
  const absolute = negative ? -paisa : paisa;
  const whole = (absolute / 100n).toString();
  const fraction = (absolute % 100n).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

function text(value: string | null | undefined): string {
  return escapeFreightCsvText(value);
}

function pkr(value: PaisaString | bigint | null | undefined): string {
  return formatFreightPkrCell(value);
}

function booleanCell(value: boolean): string {
  return text(value ? 'TRUE' : 'FALSE');
}

function joinCsv(lines: readonly string[]): string {
  return `${lines.join('\r\n')}\r\n`;
}

function metadataLines(result: FreightRunResult, name: FreightExportName): string[] {
  return [
    `export,${text(name)}`,
    `run_id,${text(result.runId)}`,
    `analysis_cutoff,${text(result.cutoff)}`,
    `schema_version,${text(result.schemaVersion)}`,
    `rule_version,${text(result.ruleVersion)}`,
    `input_fingerprint,${text(result.fingerprint.value)}`,
    `source_files,${text(result.sourceFiles.map((file) => file.fileName).join(';'))}`,
  ];
}

function buildCsv(
  result: FreightRunResult,
  name: FreightExportName,
  header: string,
  rows: readonly (readonly string[])[],
): string {
  return joinCsv([
    ...metadataLines(result, name),
    '',
    header,
    ...rows.map((row) => row.join(',')),
  ]);
}

function summaryRows(result: FreightRunResult): string[][] {
  const dashboard = result.dashboard;
  return [
    [text('status'), '', text(result.status)],
    [text('job_count'), '', text(String(dashboard.jobCount))],
    [text('comparable_job_count'), '', text(String(dashboard.comparableJobCount))],
    [text('recorded_revenue_PKR'), pkr(dashboard.recordedRevenuePaisa), ''],
    [text('recorded_direct_cost_PKR'), pkr(dashboard.recordedDirectCostPaisa), ''],
    [text('recorded_gross_profit_PKR'), pkr(dashboard.recordedGrossProfitPaisa), ''],
    [
      text('expected_gross_profit_comparable_PKR'),
      pkr(dashboard.expectedGrossProfitComparablePaisa),
      '',
    ],
    [
      text('recorded_gross_profit_comparable_PKR'),
      pkr(dashboard.recordedGrossProfitComparablePaisa),
      '',
    ],
    [text('net_variance_comparable_PKR'), pkr(dashboard.netVarianceComparablePaisa), ''],
    [
      text('gross_adverse_variance_comparable_PKR'),
      pkr(dashboard.grossAdverseVarianceComparablePaisa),
      '',
    ],
    [
      text('favourable_variance_comparable_PKR'),
      pkr(dashboard.favourableVarianceComparablePaisa),
      '',
    ],
    [text('receivables_PKR'), pkr(dashboard.receivablesPaisa), ''],
    [text('payables_PKR'), pkr(dashboard.payablesPaisa), ''],
    [text('excess_customer_payments_PKR'), pkr(dashboard.excessCustomerPaymentsPaisa), ''],
    [text('excess_supplier_payments_PKR'), pkr(dashboard.excessSupplierPaymentsPaisa), ''],
    [text('finding_count'), '', text(String(dashboard.findingCount))],
    [text('diagnostic_count'), '', text(String(dashboard.diagnosticCount))],
  ];
}

function jobsRows(result: FreightRunResult): string[][] {
  const origins = new Map(result.jobOrigins.map((origin) => [origin.jobId, origin]));
  return result.jobs.map((job: FreightJobResult) => {
    const origin = origins.get(job.jobId);
    return [
      text(job.jobId),
      text(job.status),
      text(origin?.origin ?? null),
      text(origin?.destination ?? null),
      pkr(job.expectedRevenuePaisa),
      pkr(job.expectedCostPaisa),
      pkr(job.expectedGrossProfitPaisa),
      pkr(job.recordedRevenuePaisa),
      pkr(job.recordedDirectCostPaisa),
      pkr(job.recordedGrossProfitPaisa),
      pkr(job.signedVariancePaisa),
      pkr(job.adverseVariancePaisa),
      pkr(job.favourableVariancePaisa),
      text(job.grossMarginPercent),
      pkr(job.receivablesPaisa),
      pkr(job.payablesPaisa),
      booleanCell(job.comparable),
      booleanCell(job.provisional),
      text(job.reliability.revenue),
      text(job.reliability.cost),
      text(job.reliability.receivables),
      text(job.reliability.payables),
      text(job.reliability.baseline),
    ];
  });
}

function findingsRows(result: FreightRunResult): string[][] {
  return result.findings.map((finding: FreightFinding) => {
    const evidenceJson = JSON.stringify(
      finding.evidence.map((evidence) => ({
        file: evidence.file,
        sourceRow: evidence.sourceRow,
        recordId: evidence.recordId,
        reference: evidence.reference,
        amountPaisa: pkr(evidence.amountPaisa),
      })),
    );
    return [
      text(finding.stableId),
      text(finding.ruleId),
      text(finding.code),
      text(finding.jobId),
      text(finding.entityType),
      text(finding.entityId),
      pkr(finding.exposurePaisa),
      text(finding.dueStatus),
      text(finding.severity),
      text(finding.status),
      booleanCell(finding.provisional),
      text(finding.nextAction),
      text(finding.explanation),
      text(String(finding.evidence.length)),
      text(evidenceJson),
    ];
  });
}

function diagnosticsRows(result: FreightRunResult): string[][] {
  return result.diagnostics.map((diagnostic: FreightDiagnostic) => [
    text(diagnostic.code),
    text(diagnostic.severity),
    text(diagnostic.file),
    text(diagnostic.sourceRow === null ? null : String(diagnostic.sourceRow)),
    text(diagnostic.recordId ?? null),
    text(diagnostic.jobId ?? null),
    text(diagnostic.field),
    text(diagnostic.message),
    text(JSON.stringify(diagnostic.affectedReferences)),
  ]);
}

function invoiceBalancesRows(result: FreightRunResult): string[][] {
  return result.invoiceBalances.map((balance: FreightInvoiceBalance) => [
    text(balance.file),
    text(balance.recordId),
    text(balance.jobId),
    text(balance.counterpartyId),
    text(balance.documentRef),
    pkr(balance.amountPaisa),
    pkr(balance.paidPaisa),
    pkr(balance.allocatedPaisa),
    pkr(balance.outstandingPaisa),
    pkr(balance.excessPaisa),
    text(balance.dueDate),
    text(balance.status),
    text(balance.chargeRef),
    booleanCell(balance.reimbursable),
    pkr(balance.approvedRecoveryPaisa),
  ]);
}

export function buildFreightExport(
  result: FreightRunResult,
  name: FreightExportName,
): FreightExport {
  switch (name) {
    case 'summary':
      return {
        name,
        fileName: EXPORT_FILE_NAMES[name],
        csv: buildCsv(result, name, SUMMARY_HEADER, summaryRows(result)),
      };
    case 'jobs':
      return {
        name,
        fileName: EXPORT_FILE_NAMES[name],
        csv: buildCsv(result, name, JOBS_HEADER, jobsRows(result)),
      };
    case 'findings':
      return {
        name,
        fileName: EXPORT_FILE_NAMES[name],
        csv: buildCsv(result, name, FINDINGS_HEADER, findingsRows(result)),
      };
    case 'diagnostics':
      return {
        name,
        fileName: EXPORT_FILE_NAMES[name],
        csv: buildCsv(result, name, DIAGNOSTICS_HEADER, diagnosticsRows(result)),
      };
    case 'invoiceBalances':
      return {
        name,
        fileName: EXPORT_FILE_NAMES[name],
        csv: buildCsv(result, name, INVOICE_BALANCES_HEADER, invoiceBalancesRows(result)),
      };
    default: {
      const exhaustive: never = name;
      throw new Error(`Unknown freight export: ${exhaustive}`);
    }
  }
}

export function buildFreightExports(result: FreightRunResult): readonly FreightExport[] {
  return EXPORT_ORDER.map((name) => buildFreightExport(result, name));
}
