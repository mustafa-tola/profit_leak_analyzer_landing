import type { FreightExportName } from '../../index';

export const EXPORT_NAMES_FILES: readonly (readonly [FreightExportName, string])[] = [
  ['summary', 'freight_summary.csv'],
  ['jobs', 'freight_jobs.csv'],
  ['findings', 'freight_findings.csv'],
  ['diagnostics', 'freight_diagnostics.csv'],
  ['invoiceBalances', 'freight_invoice_balances.csv'],
];

export const EXPORT_HEADERS: Readonly<Record<FreightExportName, string>> = {
  summary: 'metric,value_PKR,value_text',
  jobs:
    'job_id,status,origin,destination,expected_revenue_PKR,expected_cost_PKR,' +
    'expected_gross_profit_PKR,recorded_revenue_PKR,recorded_direct_cost_PKR,' +
    'recorded_gross_profit_PKR,signed_variance_PKR,adverse_variance_PKR,' +
    'favourable_variance_PKR,gross_margin_percent,receivables_PKR,payables_PKR,' +
    'comparable,provisional,revenue_reliability,cost_reliability,' +
    'receivables_reliability,payables_reliability,baseline_reliability',
  findings:
    'finding_id,rule_id,code,job_id,entity_type,entity_id,exposure_PKR,due_status,' +
    'severity,status,provisional,next_action,explanation,evidence_count,evidence_json',
  diagnostics:
    'code,severity,file,source_row,record_id,job_id,field,message,affected_references_json',
  invoiceBalances:
    'file,record_id,job_id,counterparty_id,document_ref,amount_PKR,paid_PKR,' +
    'allocated_PKR,outstanding_PKR,excess_PKR,due_date,due_status,charge_ref,' +
    'reimbursable,approved_recovery_PKR',
};

export function metadataPrefix(name: string): string {
  return (
    `export,${name}\r\n` +
    'run_id,run:190848a5f06bb568\r\n' +
    'analysis_cutoff,2026-11-29\r\n' +
    'schema_version,freight-schema-v1\r\n' +
    'rule_version,freight-rules-v1\r\n' +
    'input_fingerprint,fnv1a64:486cb30005d16ca1\r\n' +
    'source_files,jobs.csv;customer_transactions.csv;supplier_transactions.csv\r\n' +
    '\r\n'
  );
}

export const SUMMARY_REQUIRED_LINES: readonly string[] = [
  'status,,PARTIAL_DATA',
  'job_count,,12',
  'comparable_job_count,,9',
  'recorded_revenue_PKR,1475000.00,',
  'recorded_direct_cost_PKR,1155000.00,',
  'recorded_gross_profit_PKR,320000.00,',
  'expected_gross_profit_comparable_PKR,340000.00,',
  'recorded_gross_profit_comparable_PKR,190000.00,',
  'net_variance_comparable_PKR,-150000.00,',
  'gross_adverse_variance_comparable_PKR,160000.00,',
  'favourable_variance_comparable_PKR,10000.00,',
  'receivables_PKR,250000.00,',
  'payables_PKR,67000.00,',
  'excess_customer_payments_PKR,20000.00,',
  'excess_supplier_payments_PKR,0.00,',
  'finding_count,,15',
  'diagnostic_count,,13',
];

export const FIRST_R01_EVIDENCE_CELL =
  '"[{""file"":""jobs.csv"",""sourceRow"":2,""recordId"":""FF-001"",""reference"":""FF-001"",""amountPaisa"":""250000.00""},{""file"":""customer_transactions.csv"",""sourceRow"":2,""recordId"":""C-001-INV"",""reference"":""CI-001"",""amountPaisa"":""235000.00""}]"';

export const R04_EVIDENCE_AMOUNT_FRAGMENTS: readonly string[] = [
  '""amountPaisa"":""30000.00""',
  '""amountPaisa"":""10000.00""',
];
