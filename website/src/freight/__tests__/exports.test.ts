import { describe, expect, it } from 'vitest';
import {
  buildFreightExport,
  buildFreightExports,
  escapeFreightCsvText,
  formatFreightPkrCell,
  type FreightRunResult,
} from '../index';
import { analyzeSample } from './support/fixtures';
import {
  EXPORT_HEADERS,
  EXPORT_NAMES_FILES,
  FIRST_R01_EVIDENCE_CELL,
  metadataPrefix,
  R04_EVIDENCE_AMOUNT_FRAGMENTS,
  SUMMARY_REQUIRED_LINES,
} from './support/exportSnapshot';

function sampleRun(): FreightRunResult {
  const outcome = analyzeSample();
  if (outcome.status === 'BLOCKED') throw new Error('sample fixture unexpectedly blocked');
  return outcome;
}

function dataLines(csv: string, name: string): string[] {
  const prefix = metadataPrefix(name);
  expect(csv.startsWith(prefix)).toBe(true);
  return csv.slice(prefix.length).replace(/\r\n$/, '').split('\r\n');
}

describe('export snapshots and CSV escaping', () => {
  it('emits the five named exports with exact metadata, headers and line endings', () => {
    const exports = buildFreightExports(sampleRun());
    expect(exports.map((entry) => [entry.name, entry.fileName])).toEqual(EXPORT_NAMES_FILES);

    for (const entry of exports) {
      expect(entry.csv.startsWith(metadataPrefix(entry.name))).toBe(true);
      expect(entry.csv.startsWith('\uFEFF')).toBe(false);
      expect(entry.csv.endsWith('\r\n')).toBe(true);
      expect(entry.csv.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
      const lines = dataLines(entry.csv, entry.name);
      expect(lines[0]).toBe(EXPORT_HEADERS[entry.name]);
    }
  });

  it('writes the frozen summary lines with three columns', () => {
    const csv = buildFreightExport(sampleRun(), 'summary').csv;
    const lines = dataLines(csv, 'summary');
    expect(lines[0]).toBe('metric,value_PKR,value_text');
    for (const line of SUMMARY_REQUIRED_LINES) expect(lines).toContain(line);
    for (const line of lines) expect(line.split(',').length).toBe(3);
  });

  it('neutralises spreadsheet formulas and formats paisa cells exactly', () => {
    expect(escapeFreightCsvText('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeFreightCsvText('+x')).toBe("'+x");
    expect(escapeFreightCsvText('-x')).toBe("'-x");
    expect(escapeFreightCsvText('@cmd')).toBe("'@cmd");
    expect(escapeFreightCsvText('a\tb')).toBe("'a\tb");
    expect(escapeFreightCsvText('a"b')).toBe('"a""b"');

    expect(formatFreightPkrCell('147500000')).toBe('1475000.00');
    expect(formatFreightPkrCell('5')).toBe('0.05');
    expect(formatFreightPkrCell('-1005')).toBe('-10.05');
    expect(formatFreightPkrCell(null)).toBe('');
  });

  it('escapes the formula-like origin and blanks unknown job baselines in the jobs export', () => {
    const csv = buildFreightExport(sampleRun(), 'jobs').csv;
    expect(csv).toContain("'=Istanbul");
    const lines = dataLines(csv, 'jobs');
    const ff011 = lines.find((line) => line.startsWith('FF-011,'));
    expect(ff011).toBeDefined();
    const cells = ff011?.split(',') ?? [];
    expect(cells.slice(4, 7)).toEqual(['', '', '']);
    expect(cells[10]).toBe('');
    expect(cells[4]).not.toBe('0');
  });

  it('embeds the exact escaped evidence JSON in the findings export', () => {
    const csv = buildFreightExport(sampleRun(), 'findings').csv;
    expect(csv).toContain(FIRST_R01_EVIDENCE_CELL);
    const lines = dataLines(csv, 'findings');
    const r04 = lines.find((line) => line.includes(',R04,'));
    expect(r04).toBeDefined();
    for (const fragment of R04_EVIDENCE_AMOUNT_FRAGMENTS) expect(r04).toContain(fragment);
  });

  it('preserves integer paisa strings beyond JavaScript number precision', () => {
    const result = sampleRun();
    const finding = result.findings[0];
    const evidence = { ...finding.evidence[0], amountPaisa: '9007199254740993' };
    const csv = buildFreightExport({
      ...result,
      findings: [{ ...finding, evidence: [evidence] }],
    }, 'findings').csv;
    expect(csv).toContain('""amountPaisa"":""9007199254740993""');
  });
});
