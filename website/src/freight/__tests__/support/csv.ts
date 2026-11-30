import type { FreightFileKey, FreightInputFiles } from '../../index';
import { readFixtureBytes } from './fixtures';

export const JOB_COLUMNS: readonly string[] = [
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

export const CUSTOMER_COLUMNS: readonly string[] = [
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

export const SUPPLIER_COLUMNS: readonly string[] = [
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

export const COLUMNS: Readonly<Record<FreightFileKey, readonly string[]>> = {
  jobs: JOB_COLUMNS,
  customerTransactions: CUSTOMER_COLUMNS,
  supplierTransactions: SUPPLIER_COLUMNS,
};

export type CsvRows = string[][];
export type RowsByKind = Record<FreightFileKey, CsvRows>;
export type PartialRowsByKind = Partial<Record<FreightFileKey, CsvRows | null>>;

function parseRows(text: string): CsvRows {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: CsvRows = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let index = 0;

  const finishRow = (): void => {
    row.push(field);
    rows.push(row);
    row = [];
    field = '';
  };

  while (index < source.length) {
    const character = source[index];
    if (inQuotes) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        inQuotes = false;
        index += 1;
        continue;
      }
      field += character;
      index += 1;
      continue;
    }
    if (character === '"') {
      inQuotes = true;
      index += 1;
      continue;
    }
    if (character === ',') {
      row.push(field);
      field = '';
      index += 1;
      continue;
    }
    if (character === '\r' || character === '\n') {
      if (character === '\r' && source[index + 1] === '\n') index += 1;
      finishRow();
      index += 1;
      continue;
    }
    field += character;
    index += 1;
  }
  if (field.length > 0 || row.length > 0) finishRow();
  return rows;
}

export function rowsFromBytes(bytes: Uint8Array): CsvRows {
  return parseRows(new TextDecoder().decode(bytes));
}

function cloneRows(rows: CsvRows): CsvRows {
  return rows.map((row) => row.slice());
}

export function replaceCell(
  rows: CsvRows,
  kind: FreightFileKey,
  sourceRow: number,
  field: string,
  value: string,
): CsvRows {
  const result = cloneRows(rows);
  const column = COLUMNS[kind].indexOf(field);
  if (column < 0) throw new Error(`Unknown ${kind} column: ${field}`);
  if (sourceRow < 1 || sourceRow > result.length) {
    throw new Error(`Source row ${sourceRow} is outside ${kind}`);
  }
  result[sourceRow - 1][column] = value;
  return result;
}

export function renameHeaderCell(
  rows: CsvRows,
  kind: FreightFileKey,
  from: string,
  to: string,
): CsvRows {
  const result = cloneRows(rows);
  const column = COLUMNS[kind].indexOf(from);
  if (column < 0) throw new Error(`Unknown ${kind} column: ${from}`);
  if (result[0]?.[column] !== from) {
    throw new Error(`Header cell ${from} is not in the expected column`);
  }
  result[0][column] = to;
  return result;
}

export function removeRows(rows: CsvRows, sourceRows: readonly number[]): CsvRows {
  const removed = new Set(sourceRows);
  return cloneRows(rows).filter((_, index) => !removed.has(index + 1));
}

export function appendRow(rows: CsvRows, values: readonly string[]): CsvRows {
  const result = cloneRows(rows);
  result.push(values.slice());
  return result;
}

export function buildDataRows(
  kind: FreightFileKey,
  dataRows: readonly (readonly string[])[],
): CsvRows {
  const width = COLUMNS[kind].length;
  const rows: CsvRows = [COLUMNS[kind].slice()];
  for (const dataRow of dataRows) {
    if (dataRow.length !== width) {
      throw new Error(`${kind} data row has ${dataRow.length} cells; expected ${width}`);
    }
    rows.push(dataRow.slice());
  }
  return rows;
}

function quoteCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function serializeCsv(rows: CsvRows): string {
  return `${rows.map((row) => row.map(quoteCell).join(',')).join('\r\n')}\r\n`;
}

export function csvBytes(rows: CsvRows): Uint8Array {
  return new TextEncoder().encode(serializeCsv(rows));
}

export function filesFromRows(rows: PartialRowsByKind): FreightInputFiles {
  return {
    jobs: rows.jobs == null ? null : csvBytes(rows.jobs),
    customerTransactions: rows.customerTransactions == null ? null : csvBytes(rows.customerTransactions),
    supplierTransactions: rows.supplierTransactions == null ? null : csvBytes(rows.supplierTransactions),
  };
}

export function mutateSample(mutate: (rows: RowsByKind) => void): FreightInputFiles {
  const rows: RowsByKind = {
    jobs: rowsFromBytes(readFixtureBytes('jobs.csv')),
    customerTransactions: rowsFromBytes(readFixtureBytes('customer_transactions.csv')),
    supplierTransactions: rowsFromBytes(readFixtureBytes('supplier_transactions.csv')),
  };
  mutate(rows);
  return filesFromRows(rows);
}

export function largeButFewRowsBytes(): Uint8Array {
  const padded = 'X'.repeat(1024 * 1024 + 64);
  return csvBytes(
    buildDataRows('jobs', [
      [
        'FF-BIG',
        'CBIG',
        '2026-11-01',
        'IMPORT',
        'SEA',
        'CLOSED',
        '0',
        '0',
        'TRUE',
        'TRUE',
        'Karachi',
        padded,
      ],
    ]),
  );
}
