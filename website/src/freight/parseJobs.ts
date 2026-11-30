import {
  BOOLEANS,
  DIRECTIONS,
  FILE_NAMES,
  JOB_HEADER,
  JOB_STATUSES,
  TRANSPORT_MODES,
  isOneOf,
} from './constants';
import { createDiagnostic, type DiagnosticGroup, type OrderedDiagnostic } from './diagnostics';
import { isValidIsoDate } from './date';
import { InvalidMoneyError, parseMoney } from './money';
import { trimField, validateText, type TextValidation } from './text';

export type JobDisposition = 'accepted' | 'rejected' | 'futureExcluded';

export interface ParsedJob {
  sourceRow: number;
  jobId: string;
  customerId: string;
  jobDate: string;
  origin: string;
  destination: string;
  status: string;
  expectedRevenue: bigint | null;
  expectedCost: bigint | null;
  revenueComplete: boolean;
  costComplete: boolean;
  disposition: JobDisposition;
  diagnostics: OrderedDiagnostic[];
  normalizedContent: string;
}

const INDEX = {
  jobId: JOB_HEADER.indexOf('job_id'),
  customerId: JOB_HEADER.indexOf('customer_id'),
  jobDate: JOB_HEADER.indexOf('job_date'),
  direction: JOB_HEADER.indexOf('direction'),
  transportMode: JOB_HEADER.indexOf('transport_mode'),
  status: JOB_HEADER.indexOf('status'),
  expectedRevenue: JOB_HEADER.indexOf('expected_revenue'),
  expectedCost: JOB_HEADER.indexOf('expected_cost'),
  revenueComplete: JOB_HEADER.indexOf('revenue_complete'),
  costComplete: JOB_HEADER.indexOf('cost_complete'),
  origin: JOB_HEADER.indexOf('origin'),
  destination: JOB_HEADER.indexOf('destination'),
};

const GROUP: DiagnosticGroup = 'otherJob';
const FILE = FILE_NAMES.jobs;

function textMessage(field: string, validation: TextValidation): string {
  if (validation.reason === 'BLANK') return `Required field ${field} is blank; the row is quarantined.`;
  if (validation.reason === 'TOO_LONG') {
    return `Field ${field} exceeds ${validation.maxLength} characters; the row is quarantined.`;
  }
  return `Field ${field} contains a control character or embedded BOM; the row is quarantined.`;
}

export function parseJobs(rows: readonly string[][]): ParsedJob[] {
  const parsed: ParsedJob[] = [];

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const fields = rows[rowIndex].map(trimField);
    const diagnostics: OrderedDiagnostic[] = [];
    const sourceRow = rowIndex + 1;
    const jobId = fields[INDEX.jobId];

    const add = (code: 'INVALID_DATE' | 'INVALID_AMOUNT' | 'INVALID_ENUM' | 'INVALID_TEXT', field: string | null, message: string): void => {
      diagnostics.push(
        createDiagnostic({
          code,
          file: FILE,
          sourceRow,
          ...(jobId.length > 0 ? { jobId } : {}),
          field,
          message,
          affectedReferences: jobId.length > 0 ? [jobId] : [],
          group: GROUP,
        }),
      );
    };

    const textFields = [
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
    const requiredText = new Set([
      'job_id',
      'customer_id',
      'job_date',
      'direction',
      'transport_mode',
      'status',
      'revenue_complete',
      'cost_complete',
    ]);

    for (const field of textFields) {
      const value = fields[JOB_HEADER.indexOf(field)];
      const validation = validateText(value, field, requiredText.has(field));
      if (!validation.ok) add('INVALID_TEXT', field, textMessage(field, validation));
    }

    if (fields[INDEX.jobDate].length > 0 && !isValidIsoDate(fields[INDEX.jobDate])) {
      add('INVALID_DATE', 'job_date', 'job_date is not a real Gregorian YYYY-MM-DD date; the row is quarantined.');
    }

    let expectedRevenue: bigint | null = null;
    if (fields[INDEX.expectedRevenue].length > 0) {
      try {
        expectedRevenue = parseMoney(fields[INDEX.expectedRevenue], { allowBlank: true, allowZero: true });
      } catch (error) {
        if (error instanceof InvalidMoneyError) {
          add('INVALID_AMOUNT', 'expected_revenue', 'expected_revenue is not a valid non-negative money amount; the row is quarantined.');
        }
      }
    }

    let expectedCost: bigint | null = null;
    if (fields[INDEX.expectedCost].length > 0) {
      try {
        expectedCost = parseMoney(fields[INDEX.expectedCost], { allowBlank: true, allowZero: true });
      } catch (error) {
        if (error instanceof InvalidMoneyError) {
          add('INVALID_AMOUNT', 'expected_cost', 'expected_cost is not a valid non-negative money amount; the row is quarantined.');
        }
      }
    }

    if (
      fields[INDEX.direction].length > 0 &&
      !isOneOf(DIRECTIONS, fields[INDEX.direction])
    ) {
      add('INVALID_ENUM', 'direction', 'direction is not an accepted value; the row is quarantined.');
    }
    if (
      fields[INDEX.transportMode].length > 0 &&
      !isOneOf(TRANSPORT_MODES, fields[INDEX.transportMode])
    ) {
      add('INVALID_ENUM', 'transport_mode', 'transport_mode is not an accepted value; the row is quarantined.');
    }
    if (fields[INDEX.status].length > 0 && !isOneOf(JOB_STATUSES, fields[INDEX.status])) {
      add('INVALID_ENUM', 'status', 'status is not an accepted value; the row is quarantined.');
    }

    if (fields[INDEX.revenueComplete].length > 0 && !isOneOf(BOOLEANS, fields[INDEX.revenueComplete])) {
      add('INVALID_ENUM', 'revenue_complete', 'revenue_complete is not TRUE or FALSE; the row is quarantined.');
    }
    if (fields[INDEX.costComplete].length > 0 && !isOneOf(BOOLEANS, fields[INDEX.costComplete])) {
      add('INVALID_ENUM', 'cost_complete', 'cost_complete is not TRUE or FALSE; the row is quarantined.');
    }

    parsed.push({
      sourceRow,
      jobId,
      customerId: fields[INDEX.customerId],
      jobDate: fields[INDEX.jobDate],
      origin: fields[INDEX.origin],
      destination: fields[INDEX.destination],
      status: fields[INDEX.status],
      expectedRevenue,
      expectedCost,
      revenueComplete: fields[INDEX.revenueComplete] === 'TRUE',
      costComplete: fields[INDEX.costComplete] === 'TRUE',
      disposition: diagnostics.length === 0 ? 'accepted' : 'rejected',
      diagnostics,
      normalizedContent: fields.join('\u001f'),
    });
  }

  return parsed;
}
