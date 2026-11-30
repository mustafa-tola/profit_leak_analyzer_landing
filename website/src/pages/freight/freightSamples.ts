import type { FreightFileKey, FreightInputFiles } from '../../freight/index';
import jobsCsv from '../../freight/fixtures/sample/jobs.csv?raw';
import customerCsv from '../../freight/fixtures/sample/customer_transactions.csv?raw';
import supplierCsv from '../../freight/fixtures/sample/supplier_transactions.csv?raw';
import type { FreightInputNames } from './freightState';

export const DEFAULT_FREIGHT_CUTOFF = '2026-11-29';

export const FREIGHT_SAMPLE_FILE_NAMES = {
  jobs: 'jobs.csv',
  customerTransactions: 'customer_transactions.csv',
  supplierTransactions: 'supplier_transactions.csv',
} as const;

const JOB_TEMPLATE_HEADER =
  'job_id,customer_id,job_date,direction,transport_mode,status,expected_revenue,expected_cost,revenue_complete,cost_complete,origin,destination';
const CUSTOMER_TEMPLATE_HEADER =
  'record_id,job_id,customer_id,transaction_type,document_ref,related_invoice_ref,transaction_date,due_date,amount,charge_ref';
const SUPPLIER_TEMPLATE_HEADER =
  'record_id,job_id,supplier_id,transaction_type,document_ref,related_invoice_ref,transaction_date,due_date,amount,cost_category,reimbursable,charge_ref,approved_recovery_amount';

export const FREIGHT_TEMPLATES: Record<
  FreightFileKey,
  { fileName: string; csv: string }
> = {
  jobs: {
    fileName: 'jobs_template.csv',
    csv: `${JOB_TEMPLATE_HEADER}\r\n`,
  },
  customerTransactions: {
    fileName: 'customer_transactions_template.csv',
    csv: `${CUSTOMER_TEMPLATE_HEADER}\r\n`,
  },
  supplierTransactions: {
    fileName: 'supplier_transactions_template.csv',
    csv: `${SUPPLIER_TEMPLATE_HEADER}\r\n`,
  },
};

export function loadFreightSample(): {
  files: FreightInputFiles;
  inputNames: FreightInputNames;
  cutoff: string;
} {
  const encode = (text: string) => new TextEncoder().encode(text);
  return {
    files: {
      jobs: encode(jobsCsv),
      customerTransactions: encode(customerCsv),
      supplierTransactions: encode(supplierCsv),
    },
    inputNames: { ...FREIGHT_SAMPLE_FILE_NAMES },
    cutoff: DEFAULT_FREIGHT_CUTOFF,
  };
}
