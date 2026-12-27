import type {
  FreightFinding,
  FreightFileName,
  FreightJobResult,
  FreightRowCounts,
} from '../../../freight/index';
import {
  defaultFreightTranslate,
  formatFreightPaisa,
  freightDueStatusLabel,
  freightFindingLabel,
  type Translate,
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

export function formatFreightSourceLabel(
  file: FreightFileName | 'INPUT',
  translate: Translate = defaultFreightTranslate,
): string {
  if (file === 'INPUT') return translate('freight.viewModels.sourceLabels.INPUT');
  if (file === 'jobs.csv') return translate('freight.viewModels.sourceLabels.jobsCsv');
  if (file === 'customer_transactions.csv') {
    return translate('freight.viewModels.sourceLabels.customerTransactionsCsv');
  }
  return translate('freight.viewModels.sourceLabels.supplierTransactionsCsv');
}

export function formatFreightFileSize(
  byteLength: number,
  translate: Translate = defaultFreightTranslate,
): string {
  const bytes = translate('freight.format.bytes');
  if (!Number.isFinite(byteLength) || byteLength <= 0) return `0 ${bytes}`;
  if (byteLength < 1024) return `${Math.floor(byteLength)} ${bytes}`;

  const units = [
    translate('freight.format.kilobytes'),
    translate('freight.format.megabytes'),
    translate('freight.format.gigabytes'),
  ] as const;
  let value = byteLength;
  let unitIndex = -1;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const displayed = value < 10 ? value.toFixed(1).replace(/\.0$/, '') : Math.round(value).toString();
  return `${displayed} ${units[unitIndex]}`;
}

export function buildFileSelectionView(
  input: {
    bytes: Uint8Array | null;
    name: string;
    rowCounts?: FreightRowCounts | null;
  },
  translate: Translate = defaultFreightTranslate,
): FileSelectionView {
  if (input.bytes === null) {
    return {
      selected: false,
      displayName: '',
      sizeText: '',
      rowCountText: translate('freight.viewModels.selection.rowCountPending'),
    };
  }

  const counts = input.rowCounts ?? null;
  const notUsed =
    counts === null
      ? null
      : counts.rejected + counts.duplicateSuppressed + counts.futureExcluded;

  return {
    selected: true,
    displayName:
      input.name.trim() === ''
        ? translate('freight.viewModels.selection.selectedFile')
        : input.name.trim(),
    sizeText: formatFreightFileSize(input.bytes.byteLength, translate),
    rowCountText:
      counts === null || notUsed === null
        ? translate('freight.viewModels.selection.rowCountPending')
        : translate('freight.viewModels.selection.rowCounts', {
            accepted: counts.accepted,
            notUsed,
          }),
  };
}

export function buildFinancialSignals(
  job: FreightJobResult,
  translate: Translate = defaultFreightTranslate,
): FreightFinancialSignals {
  const profitSign = signOfPaisa(job.recordedGrossProfitPaisa);
  const varianceSign = job.comparable ? signOfPaisa(job.signedVariancePaisa) : null;
  const margin = job.grossMarginPercent === null ? null : Number(job.grossMarginPercent);

  return {
    profit:
      profitSign === 1
        ? { label: translate('freight.viewModels.signals.positiveProfit'), kind: 'up', tone: 'success' }
        : profitSign === -1
          ? { label: translate('freight.viewModels.signals.negativeProfit'), kind: 'down', tone: 'error' }
          : { label: translate('freight.viewModels.signals.noProfit'), kind: 'flat', tone: 'info' },
    margin:
      margin === null || !Number.isFinite(margin)
        ? { label: translate('freight.viewModels.signals.marginNotAvailable'), kind: 'flat', tone: 'info' }
        : margin === 0
          ? { label: translate('freight.viewModels.signals.zeroMargin'), kind: 'flat', tone: 'info' }
          : margin < 0
            ? { label: translate('freight.viewModels.signals.negativeMargin'), kind: 'down', tone: 'error' }
            : { label: translate('freight.viewModels.signals.positiveMargin'), kind: 'up', tone: 'success' },
    variance:
      varianceSign === -1
        ? { label: translate('freight.viewModels.signals.belowBaseline'), kind: 'down', tone: 'error' }
        : varianceSign === 1
          ? { label: translate('freight.viewModels.signals.aboveBaseline'), kind: 'up', tone: 'success' }
          : varianceSign === 0
            ? { label: translate('freight.viewModels.signals.onBaseline'), kind: 'flat', tone: 'info' }
            : { label: translate('freight.viewModels.signals.notComparable'), kind: 'info', tone: 'info' },
    figureQuality: job.provisional
      ? { label: translate('freight.viewModels.signals.provisionalFigures'), kind: 'warning', tone: 'warning' }
      : { label: translate('freight.viewModels.signals.completeRecords'), kind: 'check', tone: 'success' },
  };
}

export function buildFindingSummary(
  finding: FreightFinding,
  translate: Translate = defaultFreightTranslate,
): FindingSummaryView {
  const reference = finding.evidence.find((item) => item.reference.trim() !== '')?.reference.trim();
  const isOutstandingBalance =
    finding.code === 'OUTSTANDING_RECEIVABLE' || finding.code === 'UNBILLED_REIMBURSEMENT';

  return {
    label: freightFindingLabel(finding.code, translate),
    referenceLabel:
      reference === undefined
        ? translate('freight.viewModels.findingSummary.jobOnly', { jobId: finding.jobId })
        : translate('freight.viewModels.findingSummary.jobWithRef', {
            jobId: finding.jobId,
            reference,
          }),
    exposureLabel: isOutstandingBalance
      ? translate('freight.viewModels.findingSummary.outstandingBalance')
      : translate('freight.viewModels.findingSummary.potentialExposure'),
    exposureText:
      finding.exposurePaisa === null
        ? translate('freight.viewModels.findingSummary.amountNotCalculated')
        : formatFreightPaisa(finding.exposurePaisa),
    exposureNote: isOutstandingBalance
      ? translate('freight.viewModels.findingSummary.outstandingNote')
      : translate('freight.viewModels.findingSummary.notConfirmedLoss'),
    dueLabel:
      finding.dueStatus === null ? null : freightDueStatusLabel(finding.dueStatus, translate),
    evidence: finding.evidence.map((item, index) => ({
      key: `${item.file}-${item.reference}-${index}`,
      text: translate('freight.viewModels.findingSummary.evidenceLine', {
        source: formatFreightSourceLabel(item.file, translate),
        reference: item.reference,
        amount: formatFreightPaisa(item.amountPaisa),
      }),
    })),
  };
}
