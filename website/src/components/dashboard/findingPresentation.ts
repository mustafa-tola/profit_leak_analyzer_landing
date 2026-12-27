import { enMessages } from '../../i18n/enMessages';
import { createTranslator, type MessageKey, type Translate } from '../../i18n/useTranslation';

const defaultTranslate: Translate = createTranslator(enMessages);

const ruleCopy: Record<string, [name: MessageKey, description: MessageKey | '']> = {
  ADJUSTMENT_PRESENT: [
    'workspace.dashboard.rules.adjustmentPresent.name',
    'workspace.dashboard.rules.adjustmentPresent.description',
  ],
  AMBIGUOUS_RELATIONSHIP: [
    'workspace.dashboard.rules.ambiguousRelationship.name',
    'workspace.dashboard.rules.ambiguousRelationship.description',
  ],
  COD_MISMATCH: [
    'workspace.dashboard.rules.codMismatch.name',
    'workspace.dashboard.rules.codMismatch.description',
  ],
  DUE_DATE_UNKNOWN: [
    'workspace.dashboard.rules.dueDateUnknown.name',
    'workspace.dashboard.rules.dueDateUnknown.description',
  ],
  EXPECTED_UNKNOWN: [
    'workspace.dashboard.rules.expectedUnknown.name',
    'workspace.dashboard.rules.expectedUnknown.description',
  ],
  FEE_ATTRIBUTION_EXCEEDS_SETTLEMENT: [
    'workspace.dashboard.rules.feeAttributionExceedsSettlement.name',
    'workspace.dashboard.rules.feeAttributionExceedsSettlement.description',
  ],
  FEE_DISCREPANCY: [
    'workspace.dashboard.rules.feeDiscrepancy.name',
    'workspace.dashboard.rules.feeDiscrepancy.description',
  ],
  FEE_NOT_ATTRIBUTABLE: [
    'workspace.dashboard.rules.feeNotAttributable.name',
    'workspace.dashboard.rules.feeNotAttributable.description',
  ],
  INVALID_ROW: [
    'workspace.dashboard.rules.invalidRow.name',
    'workspace.dashboard.rules.invalidRow.description',
  ],
  OVER_ALLOCATED_SETTLEMENT: [
    'workspace.dashboard.rules.overAllocatedSettlement.name',
    'workspace.dashboard.rules.overAllocatedSettlement.description',
  ],
  OVERDUE_SETTLEMENT: [
    'workspace.dashboard.rules.overdueSettlement.name',
    'workspace.dashboard.rules.overdueSettlement.description',
  ],
  OVERPAID: [
    'workspace.dashboard.rules.overpaid.name',
    'workspace.dashboard.rules.overpaid.description',
  ],
  PARTIAL_SETTLEMENT: [
    'workspace.dashboard.rules.partialSettlement.name',
    'workspace.dashboard.rules.partialSettlement.description',
  ],
  RTO_COST: [
    'workspace.dashboard.rules.rtoCost.name',
    'workspace.dashboard.rules.rtoCost.description',
  ],
  RTO_FEE_DISCREPANCY: [
    'workspace.dashboard.rules.rtoFeeDiscrepancy.name',
    'workspace.dashboard.rules.rtoFeeDiscrepancy.description',
  ],
  SETTLEMENT_ARITHMETIC_MISMATCH: [
    'workspace.dashboard.rules.settlementArithmeticMismatch.name',
    'workspace.dashboard.rules.settlementArithmeticMismatch.description',
  ],
  UNALLOCATED_SETTLEMENT: [
    'workspace.dashboard.rules.unallocatedSettlement.name',
    'workspace.dashboard.rules.unallocatedSettlement.description',
  ],
  UNEXPECTED_PAYMENT_ON_NON_DELIVERED: [
    'workspace.dashboard.rules.unexpectedPaymentOnNonDelivered.name',
    'workspace.dashboard.rules.unexpectedPaymentOnNonDelivered.description',
  ],
  UNKNOWN_STATUS: [
    'workspace.dashboard.rules.unknownStatus.name',
    'workspace.dashboard.rules.unknownStatus.description',
  ],
  UNMATCHED_ALLOCATION: [
    'workspace.dashboard.rules.unmatchedAllocation.name',
    'workspace.dashboard.rules.unmatchedAllocation.description',
  ],
  UNMATCHED_ORDER: [
    'workspace.dashboard.rules.unmatchedOrder.name',
    'workspace.dashboard.rules.unmatchedOrder.description',
  ],
  UNMATCHED_SHIPMENT: [
    'workspace.dashboard.rules.unmatchedShipment.name',
    'workspace.dashboard.rules.unmatchedShipment.description',
  ],
  UNSETTLED_SHIPMENT: [
    'workspace.dashboard.rules.unsettledShipment.name',
    'workspace.dashboard.rules.unsettledShipment.description',
  ],
  'SD-02': ['workspace.dashboard.rules.sd02.name', ''],
  'PV-07': ['workspace.dashboard.rules.pv07.name', ''],
  'CH-03': ['workspace.dashboard.rules.ch03.name', ''],
  'CH-05': ['workspace.dashboard.rules.ch05.name', ''],
};

export function findingPresentation(
  ruleId: string,
  translate: Translate = defaultTranslate,
): { name: string; description: string } {
  const fallback: [MessageKey, MessageKey | ''] = ['workspace.dashboard.rules.fallbackName', ''];
  const [nameKey, descriptionKey]: [MessageKey, MessageKey | ''] =
    Object.prototype.hasOwnProperty.call(ruleCopy, ruleId) ? ruleCopy[ruleId] : fallback;
  return {
    name: translate(nameKey),
    description: descriptionKey ? translate(descriptionKey) : '',
  };
}

const referenceLabels = [
  ['order_id', 'workspace.dashboard.references.order'],
  ['shipment_id', 'workspace.dashboard.references.shipment'],
  ['settlement_id', 'workspace.dashboard.references.settlement'],
  ['tracking_number', 'workspace.dashboard.references.tracking'],
] as const;

export function findingReferences(
  evidence?: Record<string, unknown>,
  translate: Translate = defaultTranslate,
) {
  return referenceLabels.flatMap(([key, labelKey]) => {
    const value = evidence?.[key];
    if (typeof value !== 'string' && typeof value !== 'number') return [];
    const identifier = String(value).trim();
    return identifier && identifier !== '\u2014' && identifier !== '-'
      ? [{ label: translate(labelKey), identifier }]
      : [];
  });
}
