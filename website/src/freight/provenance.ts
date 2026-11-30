import { FILE_NAMES, FILE_ORDER } from './constants';
import { buildFreightRunId } from './fingerprint';
import type { ParsedJob } from './parseJobs';
import type {
  FreightFingerprint,
  FreightJobOrigin,
  FreightSourceFile,
  IsoDateString,
} from './types';

export interface FreightRunProvenance {
  runId: string;
  analysisCutoff: IsoDateString;
  sourceFiles: readonly FreightSourceFile[];
  jobOrigins: readonly FreightJobOrigin[];
}

export interface BuildFreightProvenanceInput {
  jobs: readonly ParsedJob[];
  fingerprint: FreightFingerprint;
  schemaVersion: string;
  ruleVersion: string;
  cutoff: IsoDateString;
}

export function buildFreightProvenance(input: BuildFreightProvenanceInput): FreightRunProvenance {
  const sourceFiles: FreightSourceFile[] = FILE_ORDER.map((key) => ({
    key,
    fileName: FILE_NAMES[key],
  }));
  const jobOrigins: FreightJobOrigin[] = input.jobs
    .filter((job) => job.disposition === 'accepted')
    .map((job) => ({
      jobId: job.jobId,
      file: 'jobs.csv',
      sourceRow: job.sourceRow,
      origin: job.origin,
      destination: job.destination,
    }));

  return {
    runId: buildFreightRunId({
      schemaVersion: input.schemaVersion,
      ruleVersion: input.ruleVersion,
      cutoff: input.cutoff,
      fingerprint: input.fingerprint,
    }),
    analysisCutoff: input.cutoff,
    sourceFiles,
    jobOrigins,
  };
}
