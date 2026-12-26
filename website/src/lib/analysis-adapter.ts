import type { DashboardData, Kpi, CourierRow, SettlementSlice, Finding } from '../data/dashboard';
import { sampleDashboardData } from '../data/dashboard';
import { enMessages } from '../i18n/enMessages';
import { createTranslator, type Translate } from '../i18n/useTranslation';
import type { PublicAnalysisRun, PublicAnalysisSummary } from './api';

const defaultTranslate: Translate = createTranslator(enMessages);

function num(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'bigint') return Number(value);
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function paisaToRupees(value: unknown): number {
  return num(value) / 100;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function statusLabel(status: unknown): 'Provisional' | 'Needs review' | 'Overdue' {
  const s = String(status ?? '').toUpperCase();
  if (s.includes('OVERDUE') || s.includes('HIGH')) return 'Overdue';
  if (s.includes('PROVISIONAL') || s.includes('MEDIUM')) return 'Provisional';
  return 'Needs review';
}

function buildKpis(
  run: PublicAnalysisSummary | PublicAnalysisRun,
  t: Translate,
): Kpi[] {
  const counts = run.counts ?? {};
  const k = run.kpis_pkr ?? {};
  const exceptions = num(counts.exceptions);
  const shipments = num(counts.shipments ?? counts.results);
  const outstanding = k.outstanding_receivable_pkr ?? 'PKR 0.00';
  const expected = k.expected_receivable_pkr ?? 'PKR 0.00';
  const paid = k.verified_paid_pkr ?? k.verified_paid_paisa_pkr ?? 'PKR 0.00';
  const exposure = k.potential_exposure_pkr;
  const discrepancyValue = exposure ?? outstanding;
  const expectedNumber = num(expected);
  const share = (part: number) =>
    expectedNumber > 0 ? Math.max(0, Math.min(100, Math.round((part / expectedNumber) * 1000) / 10)) : 0;
  const paidShare = share(num(paid));
  const outstandingShare = share(num(outstanding));
  const discrepancyShare = share(num(discrepancyValue));

  return [
    {
      id: 'expected',
      label: t('workspace.views.settlementsView.kpiLabels.expectedReceivable'),
      value: expected,
      detail: t(shipments === 1 ? 'workspace.dashboard.adapter.kpi.shipmentsAnalyzedOne' : 'workspace.dashboard.adapter.kpi.shipmentsAnalyzedMany', { count: shipments }),
    },
    {
      id: 'paid',
      label: t('workspace.views.settlementsView.kpiLabels.verifiedPayments'),
      value: paid,
      detail: t('workspace.dashboard.adapter.kpi.asOf', { date: run.as_of_date ?? t('workspace.dashboard.adapter.kpi.analysisDate') }),
      progress: { value: paidShare, label: t('workspace.dashboard.adapter.kpi.progressOfExpected', { share: paidShare }), tone: 'accent' },
    },
    {
      id: 'outstanding',
      label: t('workspace.dashboard.adapter.kpi.outstandingReceivable'),
      value: outstanding,
      detail: run.quality_message || t('workspace.dashboard.adapter.kpi.runQuality', { quality: run.analysis_quality }),
      progress: { value: outstandingShare, label: t('workspace.dashboard.adapter.kpi.progressOfExpected', { share: outstandingShare }), tone: 'warn' },
    },
    {
      id: 'discrepancy',
      label: t('workspace.dashboard.adapter.kpi.provisionalDiscrepancies'),
      value: discrepancyValue,
      detail: t(exceptions === 1 ? 'workspace.dashboard.adapter.kpi.exceptionsOne' : 'workspace.dashboard.adapter.kpi.exceptionsMany', { count: exceptions }),
      emphasis: true,
      progress: { value: discrepancyShare, label: t('workspace.dashboard.adapter.kpi.progressOfExpectedProvisional', { share: discrepancyShare }), tone: 'warn' },
    },
  ];
}

function buildCourierRows(result: Record<string, unknown> | undefined, t: Translate): CourierRow[] {
  const rows = asArray(result?.results);
  const byCourier = new Map<string, {
    shipped: number; inTransit: number; returned: number; delivered: number;
    feeTotal: number; settleDays: number[]; codTotal: number; paidTotal: number;
  }>();
  for (const raw of rows) {
    const row = asRecord(raw);
    if (!row) continue;
    const courier = String(row.courier ?? row.courier_name ?? t('workspace.dashboard.adapter.courierUnknown'));
    const entry = byCourier.get(courier) ?? {
      shipped: 0, inTransit: 0, returned: 0, delivered: 0, feeTotal: 0, settleDays: [], codTotal: 0, paidTotal: 0,
    };
    entry.shipped += 1;
    const status = String(row.normalized_status ?? row.status ?? '').toUpperCase();
    if (status.includes('TRANSIT') || status.includes('PENDING') || status.includes('IN_PROCESS')) entry.inTransit += 1;
    else if (status.includes('RTO') || status.includes('RETURN')) entry.returned += 1;
    else if (status.includes('DELIVER')) entry.delivered += 1;
    entry.feeTotal += paisaToRupees(row.charged_delivery_fee_paisa ?? row.delivery_fee_paisa ?? row.total_deductions_paisa);
    entry.codTotal += paisaToRupees(row.cod_collected_paisa ?? row.expected_receivable_paisa);
    entry.paidTotal += paisaToRupees(row.verified_paid_paisa);
    byCourier.set(courier, entry);
  }
  const mapped = Array.from(byCourier.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([courier, s]) => ({
      courier,
      shipped: s.shipped,
      inTransit: s.inTransit,
      returned: s.returned,
      costPerDelivered: s.delivered > 0 ? Math.round(s.feeTotal / s.delivered) : Math.round(s.feeTotal),
    }));
  return mapped;
}

function buildSettlementSlices(run: PublicAnalysisRun, t: Translate): {
  slices: SettlementSlice[];
  label: string;
  progress: { settled: number; partial: number; oversettled: number; unsettled: number; unknown: number };
} {
  const kpis = asRecord(run.result?.kpis) ?? {};
  const counts = (kpis.counts_by_completeness as Record<string, number> | undefined) ?? {};
  const dueCounts = (kpis.counts_by_due_date_status as Record<string, number> | undefined) ?? {};
  const settled = num(counts.SETTLED);
  const partial = num(counts.PARTIALLY_SETTLED);
  const oversettled = num(counts.OVERSETTLED);
  const unsettled = num(counts.UNSETTLED);
  const unknown = num(counts.UNKNOWN) + num(counts.NOT_APPLICABLE);
  const overdue = num(dueCounts.OVERDUE);
  const notDue = num(dueCounts.NOT_DUE);
  const outstandingR = paisaToRupees(kpis.outstanding_receivable_paisa);
  const paidR = paisaToRupees(kpis.verified_paid_paisa);
  const overpaidR = paisaToRupees(kpis.overpaid_paisa);

  const verifiedPaidLabel = t('workspace.dashboard.adapter.settlement.verifiedPaid');
  const slices: SettlementSlice[] = [
    { label: verifiedPaidLabel, amount: Math.max(0, Math.round(paidR)), colorClass: 'bg-accent' },
    { label: t('workspace.dashboard.adapter.settlement.outstandingReceivables'), amount: Math.max(0, Math.round(outstandingR)), colorClass: 'bg-amber-500' },
    { label: t('workspace.dashboard.adapter.settlement.overpaid'), amount: Math.max(0, Math.round(overpaidR)), colorClass: 'bg-orange-700 dark:bg-orange-400' },
  ].filter((s) => s.amount > 0 || s.label === verifiedPaidLabel);

  if (slices.length === 0) slices.push({ label: t('workspace.dashboard.adapter.settlement.noAmounts'), amount: 1, colorClass: 'bg-slate-400' });
  const label = t('workspace.dashboard.adapter.settlement.statusCounts', {
    settled, partial, oversettled, unsettled, overdue, notDue, unknown,
  });
  const progress = {
    settled,
    partial,
    oversettled,
    unsettled,
    unknown,
  };
  return { slices, label, progress };
}

function buildFindings(
  result: Record<string, unknown> | undefined,
  t: Translate,
): {
  items: Finding[];
  total: number;
  label: string;
} {
  const exceptions = asArray(result?.exceptions);
  const items: Finding[] = exceptions.slice(0, 12).map((raw, index) => {
    const ex = asRecord(raw) ?? {};
    const amount = Math.round(paisaToRupees(ex.amount_paisa ?? ex.impact_paisa ?? ex.delta_paisa));
    const evidence: Record<string, unknown> = {};
    for (const key of [
      'order_id', 'shipment_id', 'tracking_number', 'settlement_id', 'courier',
      'expected_receivable_paisa', 'verified_paid_paisa', 'outstanding_paisa',
      'amount_paisa', 'delta_paisa', 'impact_paisa', 'due_date', 'settlement_date',
      'reason', 'details', 'source', 'confidence', 'severity',
    ]) {
      if (ex[key] !== undefined && ex[key] !== null && ex[key] !== '') evidence[key] = ex[key];
    }
    const publicEvidence = asRecord(ex.evidence);
    if (publicEvidence) evidence.evidence = publicEvidence;
    return {
      ruleId: String(ex.type ?? ex.exception_type ?? `EX-${index + 1}`),
      title: String(ex.description ?? ex.message ?? ex.type ?? t('workspace.dashboard.adapter.findings.fallbackTitle')),
      courier: String(ex.courier ?? '—'),
      orders: 1,
      amount: Math.max(0, amount),
      status: statusLabel(ex.severity ?? ex.due_date_status ?? ex.confidence),
      ...(Object.keys(evidence).length ? { evidence } : {}),
    };
  });
  if (items.length === 0) {
    return { items: [], total: 0, label: t('workspace.dashboard.adapter.findings.none') };
  }
  return {
    items,
    total: exceptions.length,
    label: t(exceptions.length === 1 ? 'workspace.dashboard.adapter.findings.summaryOne' : 'workspace.dashboard.adapter.findings.summaryMany', {
      total: exceptions.length,
      loaded: items.length,
    }),
  };
}

export function toDashboardData(run: PublicAnalysisRun, translate: Translate = defaultTranslate): DashboardData {
  const t = translate;
  const courierComparison = buildCourierRows(run.result, t);
  const settlement = buildSettlementSlices(run, t);
  const findings = buildFindings(run.result, t);
  return {
    source: 'live',
    runId: run.run_id,
    sellerId: run.seller_id,
    analysisQuality: run.analysis_quality,
    qualityMessage: run.quality_message,
    asOfDate: run.as_of_date,
    kpis: buildKpis(run, t),
    monthlyExpenses: sampleDashboardData.monthlyExpenses,
    monthlyExpensesLabel: t('workspace.dashboard.adapter.monthlyTrendLive'),
    courierComparison,
    courierComparisonLabel: t('workspace.dashboard.adapter.courierComparisonLive'),
    settlementStatus: settlement.slices,
    settlementLabel: settlement.label,
    settlementProgress: settlement.progress,
    findings: findings.items,
    totalFindings: findings.total,
    findingsLabel: findings.label,
    rtoDefinition: t('workspace.dashboard.adapter.rtoDefinitionLive'),
    costDefinition: t('workspace.dashboard.adapter.costDefinitionLive'),
  };
}

export function summaryToKpis(run: PublicAnalysisSummary, translate: Translate = defaultTranslate): Kpi[] {
  return buildKpis(run, translate);
}
