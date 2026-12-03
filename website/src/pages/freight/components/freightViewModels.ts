import type {
  FreightFinding,
  FreightFileName,
  FreightJobResult,
  FreightRowCounts,
} from '../../../freight/index';
import {
  FREIGHT_DUE_STATUS_LABELS,
  FREIGHT_FINDING_LABELS,
  formatFreightPaisa,
} from '../freightFormat';

export type FreightSignalKind = 'up' | 'down' | 'flat' | 'check' | 'warning' | 'info';
export type FreightSignalTone = 'success' | 'error' | 'warning' | 'info';

export interface FreightSignalView {
  label: string;
  kind: FreightSignalKind;
  tone: FreightSignalTone;
}

export interface FreightFinancialSignals {
  profit: FreightSignalView;
  margin: FreightSignalView;
  variance: FreightSignalView;
  figureQuality: FreightSignalView;
}

export interface FileSelectionView {
  selected: boolean;
  displayName: string;
  sizeText: string;
  rowCountText: string;
}

export interface FindingEvidenceView {
  key: string;
  text: string;
}

export interface FindingSummaryView {
  label: string;
  referenceLabel: string;
  exposureLabel: string;
  exposureText: string;
  exposureNote: string;
  dueLabel: string | null;
  evidence: readonly FindingEvidenceView[];
}

function signOfPaisa(value: string | null | undefined): -1 | 0 | 1 | null {
  if (value === null || value === undefined) return null;
  try {
    const amount = BigInt(value);
    return amount < 0n ? -1 : amount > 0n ? 1 : 0;
  } catch {
    return null;
  }
}

export function formatFreightSourceLabel(file: FreightFileName | 'INPUT'): string {
  if (file === 'INPUT') return 'Analysis settings';
  if (file === 'jobs.csv') return 'Jobs file';
  if (file === 'customer_transactions.csv') return 'Customer invoices and receipts';
  return 'Supplier invoices and payments';
}

export function formatFreightFileSize(byteLength: number): string {
  if (!Number.isFinite(byteLength) || byteLength <= 0) return '0 B';
  if (byteLength < 1024) return `${Math.floor(byteLength)} B`;

  const units = ['KB', 'MB', 'GB'] as const;
  let value = byteLength;
  let unitIndex = -1;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const displayed = value < 10 ? value.toFixed(1).replace(/\.0$/, '') : Math.round(value).toString();
  return `${displayed} ${units[unitIndex]}`;
}

export function buildFileSelectionView(input: {
  bytes: Uint8Array | null;
  name: string;
  rowCounts?: FreightRowCounts | null;
}): FileSelectionView {
  if (input.bytes === null) {
    return {
      selected: false,
      displayName: '',
      sizeText: '',
      rowCountText: 'Row count appears after checks.',
    };
  }

  const counts = input.rowCounts ?? null;
  const notUsed =
    counts === null
      ? null
      : counts.rejected + counts.duplicateSuppressed + counts.futureExcluded;

  return {
    selected: true,
    displayName: input.name.trim() === '' ? 'Selected file' : input.name.trim(),
    sizeText: formatFreightFileSize(input.bytes.byteLength),
    rowCountText:
      counts === null || notUsed === null
        ? 'Row count appears after checks.'
        : `${counts.accepted} used · ${notUsed} not used`,
  };
}

export function buildFinancialSignals(job: FreightJobResult): FreightFinancialSignals {
  const profitSign = signOfPaisa(job.recordedGrossProfitPaisa);
  const varianceSign = job.comparable ? signOfPaisa(job.signedVariancePaisa) : null;
  const margin = job.grossMarginPercent === null ? null : Number(job.grossMarginPercent);

  return {
    profit:
      profitSign === 1
        ? { label: 'Positive profit', kind: 'up', tone: 'success' }
        : profitSign === -1
          ? { label: 'Negative profit', kind: 'down', tone: 'error' }
          : { label: 'No profit', kind: 'flat', tone: 'info' },
    margin:
      margin === null || !Number.isFinite(margin)
        ? { label: 'Margin not available', kind: 'flat', tone: 'info' }
        : margin === 0
          ? { label: 'Zero margin', kind: 'flat', tone: 'info' }
          : margin < 0
            ? { label: 'Negative margin', kind: 'down', tone: 'error' }
            : { label: 'Positive margin', kind: 'up', tone: 'success' },
    variance:
      varianceSign === -1
        ? { label: 'Below baseline', kind: 'down', tone: 'error' }
        : varianceSign === 1
          ? { label: 'Above baseline', kind: 'up', tone: 'success' }
          : varianceSign === 0
            ? { label: 'On baseline', kind: 'flat', tone: 'info' }
            : { label: 'Not comparable', kind: 'info', tone: 'info' },
    figureQuality: job.provisional
      ? { label: 'Provisional figures', kind: 'warning', tone: 'warning' }
      : { label: 'Complete records', kind: 'check', tone: 'success' },
  };
}

export function buildFindingSummary(finding: FreightFinding): FindingSummaryView {
  const reference = finding.evidence.find((item) => item.reference.trim() !== '')?.reference.trim();
  const isOutstandingBalance =
    finding.code === 'OUTSTANDING_RECEIVABLE' || finding.code === 'UNBILLED_REIMBURSEMENT';

  return {
    label: FREIGHT_FINDING_LABELS[finding.code],
    referenceLabel:
      reference === undefined ? `Job ${finding.jobId}` : `Job ${finding.jobId} · Ref ${reference}`,
    exposureLabel: isOutstandingBalance ? 'Outstanding balance' : 'Potential exposure',
    exposureText:
      finding.exposurePaisa === null
        ? 'Amount not calculated'
        : formatFreightPaisa(finding.exposurePaisa),
    exposureNote: isOutstandingBalance
      ? 'Outstanding balance · not a confirmed loss.'
      : 'Not a confirmed loss.',
    dueLabel: finding.dueStatus === null ? null : FREIGHT_DUE_STATUS_LABELS[finding.dueStatus],
    evidence: finding.evidence.map((item, index) => ({
      key: `${item.file}-${item.reference}-${index}`,
      text: `${formatFreightSourceLabel(item.file)} · ${item.reference} · ${formatFreightPaisa(item.amountPaisa)}`,
    })),
  };
}
