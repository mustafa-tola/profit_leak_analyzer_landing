import type { MessageKey } from '../../i18n/useTranslation';
import type {
  DiagnosticSeverity,
  FindingCode,
  FindingStatus,
  FreightAnalysisOutcome,
  FreightBlockedResult,
  FreightFileKey,
  FreightInputFiles,
  FreightJobStatus,
  FreightRunResult,
} from '../../freight/index';

export type FreightTab = 'review' | 'checks';
export type FreightSource = 'sample' | 'upload' | null;
export type FreightJobStatusFilter = FreightJobStatus | 'ALL';
export type FreightJobSort = 'reference' | 'variance' | 'margin';
export type FreightFindingSort = 'exposure' | 'job' | 'severity';
export type FreightFindingStatusFilter = FindingStatus | 'ALL';
export type FreightFindingCategoryFilter = FindingCode | 'ALL';
export type FreightDiagnosticSeverityFilter = DiagnosticSeverity | 'ALL';
export type FreightInputNames = Record<FreightFileKey, string>;

const DEFAULT_FREIGHT_CUTOFF = '2026-11-29';

export interface FreightState {
  lastValidResult: FreightRunResult | null;
  blocked: FreightBlockedResult | null;
  loading: boolean;
  files: FreightInputFiles;
  inputNames: FreightInputNames;
  cutoff: string;
  source: FreightSource;
  selectedJobId: string | null;
  jobQuery: string;
  jobStatus: FreightJobStatusFilter;
  jobSort: FreightJobSort;
  findingQuery: string;
  findingCategory: FreightFindingCategoryFilter;
  findingStatus: FreightFindingStatusFilter;
  findingSort: FreightFindingSort;
  diagnosticSeverity: FreightDiagnosticSeverityFilter;
  tabs: FreightTab;
  resetToken: number;
  /** Key in the shared catalog (`freight.state.notices.*`), resolved at render time. */
  notice: MessageKey | null;
}

export type FreightAction =
  | { type: 'SET_CUTOFF'; cutoff: string }
  | {
      type: 'LOAD_SAMPLE';
      files: FreightInputFiles;
      inputNames: FreightInputNames;
      cutoff: string;
    }
  | { type: 'SET_FILE'; key: FreightFileKey; bytes: Uint8Array | null; name: string }
  | { type: 'ANALYSIS_STARTED' }
  | { type: 'ANALYSIS_FINISHED'; outcome: FreightAnalysisOutcome }
  | { type: 'SELECT_JOB'; jobId: string | null }
  | { type: 'SET_JOB_QUERY'; value: string }
  | { type: 'SET_JOB_STATUS'; value: FreightJobStatusFilter }
  | { type: 'SET_JOB_SORT'; value: FreightJobSort }
  | { type: 'SET_FINDING_QUERY'; value: string }
  | { type: 'SET_FINDING_CATEGORY'; value: FreightFindingCategoryFilter }
  | { type: 'SET_FINDING_STATUS'; value: FreightFindingStatusFilter }
  | { type: 'SET_FINDING_SORT'; value: FreightFindingSort }
  | { type: 'SET_DIAGNOSTIC_SEVERITY'; value: FreightDiagnosticSeverityFilter }
  | { type: 'SET_TAB'; tab: FreightTab }
  | { type: 'RESET' };

export function createInitialFreightState(): FreightState {
  return {
    lastValidResult: null,
    blocked: null,
    loading: false,
    files: { jobs: null, customerTransactions: null, supplierTransactions: null },
    inputNames: { jobs: '', customerTransactions: '', supplierTransactions: '' },
    cutoff: DEFAULT_FREIGHT_CUTOFF,
    source: null,
    selectedJobId: null,
    jobQuery: '',
    jobStatus: 'ALL',
    jobSort: 'reference',
    findingQuery: '',
    findingCategory: 'ALL',
    findingStatus: 'ALL',
    findingSort: 'exposure',
    diagnosticSeverity: 'ALL',
    tabs: 'review',
    resetToken: 0,
    notice: null,
  };
}

function invalidateAnalysis(state: FreightState, notice: MessageKey): FreightState {
  return {
    ...state,
    lastValidResult: null,
    blocked: null,
    loading: false,
    selectedJobId: null,
    jobQuery: '',
    jobStatus: 'ALL',
    jobSort: 'reference',
    findingQuery: '',
    findingCategory: 'ALL',
    findingStatus: 'ALL',
    findingSort: 'exposure',
    diagnosticSeverity: 'ALL',
    notice,
  };
}

export function freightReducer(state: FreightState, action: FreightAction): FreightState {
  switch (action.type) {
    case 'SET_CUTOFF':
      return {
        ...invalidateAnalysis(state, 'freight.state.notices.cutoffChanged'),
        cutoff: action.cutoff,
      };
    case 'LOAD_SAMPLE':
      return {
        ...invalidateAnalysis(state, 'freight.state.notices.sampleLoaded'),
        files: action.files,
        inputNames: action.inputNames,
        cutoff: action.cutoff,
        source: 'sample',
      };
    case 'SET_FILE':
      return {
        ...invalidateAnalysis(state, 'freight.state.notices.filesChanged'),
        files: { ...state.files, [action.key]: action.bytes },
        inputNames: { ...state.inputNames, [action.key]: action.name },
        source: 'upload',
      };
    case 'ANALYSIS_STARTED':
      return { ...state, loading: true, blocked: null, notice: null };
    case 'ANALYSIS_FINISHED':
      if (action.outcome.status === 'BLOCKED') {
        return {
          ...state,
          lastValidResult: state.lastValidResult,
          blocked: action.outcome,
          loading: false,
          notice: 'freight.state.notices.blockedNotice',
        };
      }
      return {
        ...state,
        lastValidResult: action.outcome,
        blocked: null,
        loading: false,
        notice:
          action.outcome.status === 'PARTIAL_DATA'
            ? 'freight.state.notices.partialNotice'
            : 'freight.state.notices.successNotice',
      };
    case 'SELECT_JOB':
      return { ...state, selectedJobId: action.jobId };
    case 'SET_JOB_QUERY':
      return { ...state, jobQuery: action.value };
    case 'SET_JOB_STATUS':
      return { ...state, jobStatus: action.value };
    case 'SET_JOB_SORT':
      return { ...state, jobSort: action.value };
    case 'SET_FINDING_QUERY':
      return { ...state, findingQuery: action.value };
    case 'SET_FINDING_CATEGORY':
      return { ...state, findingCategory: action.value };
    case 'SET_FINDING_STATUS':
      return { ...state, findingStatus: action.value };
    case 'SET_FINDING_SORT':
      return { ...state, findingSort: action.value };
    case 'SET_DIAGNOSTIC_SEVERITY':
      return { ...state, diagnosticSeverity: action.value };
    case 'SET_TAB':
      return { ...state, tabs: action.tab };
    case 'RESET':
      return { ...createInitialFreightState(), resetToken: state.resetToken + 1 };
    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}
