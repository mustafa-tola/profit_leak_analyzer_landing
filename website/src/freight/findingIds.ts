import { fnv1a64Hex } from './fingerprint';
import type { FindingEntityType, RuleId } from './types';

export interface FreightFindingIdInput {
  ruleId: RuleId;
  jobId: string;
  entityType: FindingEntityType;
  entityId: string;
}

export function freightFindingId(input: FreightFindingIdInput): string {
  const preimage = [input.ruleId, input.jobId, input.entityType, input.entityId].join('\u001f');
  return `finding:${fnv1a64Hex(preimage)}`;
}
