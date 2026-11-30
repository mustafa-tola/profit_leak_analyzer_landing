import { FILE_NAMES, HEADERS, MAX_DATA_ROWS, MAX_FILE_BYTES } from './constants';
import { createDiagnostic, fileDiagnostic, type DiagnosticGroup, type OrderedDiagnostic } from './diagnostics';
import { trimField } from './text';
import type { FreightFileKey } from './types';

export type CsvLoadResult =
  | { ok: true; rows: string[][] }
  | { ok: false; diagnostics: OrderedDiagnostic[] };

class CsvParseError extends Error {
  readonly sourceRow: number;

  constructor(message: string, sourceRow: number) {
    super(message);
    this.name = 'CsvParseError';
    this.sourceRow = sourceRow;
  }
}

function groupForFile(fileKey: FreightFileKey): DiagnosticGroup {
  if (fileKey === 'jobs') return 'otherJob';
  if (fileKey === 'customerTransactions') return 'customer';
  return 'supplier';
}

function parseStrictCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let fieldStarted = false;
  let inQuotes = false;
  let afterQuote = false;
  let index = 0;

  const currentRow = (): number => rows.length + 1;

  const finishField = (): void => {
    row.push(field);
    field = '';
    fieldStarted = false;
    afterQuote = false;
  };

  const finishRow = (): void => {
    finishField();
    rows.push(row);
    row = [];
  };

  while (index < text.length) {
    const character = text[index];

    if (inQuotes) {
      if (character === '"') {
        if (index + 1 < text.length && text[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        inQuotes = false;
        afterQuote = true;
        index += 1;
        continue;
      }
      if (character === '\r') {
        if (index + 1 >= text.length || text[index + 1] !== '\n') {
          throw new CsvParseError('A bare carriage return is not permitted.', currentRow());
        }
        field += '\r\n';
        index += 2;
        continue;
      }
      field += character;
      index += 1;
      continue;
    }

    if (afterQuote && character !== ',' && character !== '\n' && character !== '\r') {
      throw new CsvParseError('A quoted field must end at a delimiter.', currentRow());
    }

    if (character === '"') {
      if (fieldStarted || afterQuote) {
        throw new CsvParseError('A quote is only permitted at the start of a field.', currentRow());
      }
      inQuotes = true;
      fieldStarted = true;
      index += 1;
      continue;
    }

    if (character === ',') {
      finishField();
      index += 1;
      continue;
    }

    if (character === '\n') {
      finishRow();
      index += 1;
      continue;
    }

    if (character === '\r') {
      if (index + 1 >= text.length || text[index + 1] !== '\n') {
        throw new CsvParseError('A bare carriage return is not permitted.', currentRow());
      }
      finishRow();
      index += 2;
      continue;
    }

    field += character;
    fieldStarted = true;
    index += 1;
  }

  if (inQuotes) throw new CsvParseError('A quoted field is not closed.', currentRow());
  if (fieldStarted || row.length > 0) finishRow();

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    const isBlank = rows[rowIndex].every((value) => trimField(value).length === 0);
    if (isBlank) throw new CsvParseError('Blank logical records are not permitted.', rowIndex + 1);
  }

  return rows;
}

export function loadCsvFile(fileKey: FreightFileKey, bytes: Uint8Array | null): CsvLoadResult {
  const file = FILE_NAMES[fileKey];
  const group = groupForFile(fileKey);

  if (bytes === null) {
    return {
      ok: false,
      diagnostics: [fileDiagnostic('FILE_MISSING', file, 'A required input file is missing.', group)],
    };
  }

  if (bytes.byteLength > MAX_FILE_BYTES) {
    return {
      ok: false,
      diagnostics: [fileDiagnostic('FILE_LIMIT_EXCEEDED', file, 'The file exceeds the 1 MiB size limit.', group)],
    };
  }

  let source = bytes;
  if (source.length >= 3 && source[0] === 0xef && source[1] === 0xbb && source[2] === 0xbf) {
    source = source.subarray(3);
  }

  let text: string;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    text = decoder.decode(source);
  } catch {
    return {
      ok: false,
      diagnostics: [fileDiagnostic('INVALID_ENCODING', file, 'The file is not valid UTF-8.', group)],
    };
  }

  let rows: string[][];
  try {
    rows = parseStrictCsv(text);
  } catch (error) {
    const sourceRow = error instanceof CsvParseError ? error.sourceRow : null;
    return {
      ok: false,
      diagnostics: [
        createDiagnostic({
          code: 'INVALID_CSV',
          file,
          sourceRow,
          field: null,
          message: 'The file contains malformed CSV structure.',
          affectedReferences: [],
          group,
        }),
      ],
    };
  }

  const expectedLength = HEADERS[fileKey].length;
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    if (rows[rowIndex].length !== expectedLength) {
      return {
        ok: false,
        diagnostics: [
          createDiagnostic({
            code: 'INVALID_CSV',
            file,
            sourceRow: rowIndex + 1,
            field: null,
            message: 'The file contains malformed CSV structure.',
            affectedReferences: [],
            group,
          }),
        ],
      };
    }
  }

  if (rows.length === 0 || !sameHeader(rows[0], HEADERS[fileKey])) {
    return {
      ok: false,
      diagnostics: [fileDiagnostic('INVALID_HEADER', file, 'The file header does not match the required header.', group)],
    };
  }

  if (rows.length - 1 > MAX_DATA_ROWS) {
    return {
      ok: false,
      diagnostics: [fileDiagnostic('FILE_LIMIT_EXCEEDED', file, 'The file exceeds the 1,000 data row limit.', group)],
    };
  }

  return { ok: true, rows };
}

function sameHeader(actual: readonly string[], expected: readonly string[]): boolean {
  if (actual.length !== expected.length) return false;
  for (let index = 0; index < expected.length; index += 1) {
    if (actual[index] !== expected[index]) return false;
  }
  return true;
}
