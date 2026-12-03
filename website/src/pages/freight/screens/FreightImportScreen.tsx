import type { Dispatch } from 'react';
import { FileSpreadsheet, UploadCloud } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import type { FreightFileKey } from '../../../freight/index';
import { downloadFreightFile } from '../freightDownload';
import {
  FREIGHT_SAMPLE_FILE_NAMES,
  FREIGHT_TEMPLATES,
  loadFreightSample,
} from '../freightSamples';
import { FreightFilePicker } from '../components/FreightFilePicker';
import {
  FreightPreviousResultCard,
  FreightStateNotice,
} from '../components/FreightPresentation';
import { buildFileSelectionView } from '../components/freightViewModels';
import type { FreightAction, FreightState } from '../freightState';

const FILE_SLOTS: ReadonlyArray<{
  key: FreightFileKey;
  label: string;
  hint: string;
}> = [
  { key: 'jobs', label: 'Freight jobs', hint: 'One row for each freight job.' },
  {
    key: 'customerTransactions',
    label: 'Customer invoices and receipts',
    hint: 'What customers were billed and what was received.',
  },
  {
    key: 'supplierTransactions',
    label: 'Supplier invoices and payments',
    hint: 'What suppliers charged and what was paid.',
  },
];

export function FreightImportScreen({
  state,
  dispatch,
  onAnalyze,
}: {
  state: FreightState;
  dispatch: Dispatch<FreightAction>;
  onAnalyze: () => void;
}) {
  const handleFile = async (key: FreightFileKey, file: File | null) => {
    if (file === null) {
      dispatch({ type: 'SET_FILE', key, bytes: null, name: '' });
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    dispatch({ type: 'SET_FILE', key, bytes, name: file.name });
  };

  const loadSample = () => {
    const sample = loadFreightSample();
    dispatch({ type: 'LOAD_SAMPLE', ...sample });
  };

  const hasAnyFile = Object.values(state.files).some((bytes) => bytes !== null);

  return (
    <div className="grid gap-6 lg:grid-cols-12" aria-busy={state.loading}>
      <section className="lg:col-span-8" aria-labelledby="freight-import-heading">
        <h2 id="freight-import-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
          Load freight data
        </h2>
        <p className="mt-1 text-sm text-muted">
          Explore the built-in sample for a quick demo, or import your own synthetic CSV files below. Files stay in this browser.
        </p>

        <div className="mt-5 space-y-4">
          <section aria-labelledby="freight-sample-heading" className="rounded-[14px] border border-accent/30 bg-accent-soft/20 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">Sample exploration</p>
                <h3 id="freight-sample-heading" className="mt-1 font-display text-lg font-semibold text-ink">
                  Explore the built-in sample data
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Loads the built-in demo dataset and analysis date. No CSV upload needed.
                </p>
              </div>
              <Button
                leftIcon={<FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />}
                onClick={loadSample}
                className="min-h-11 shrink-0"
              >
                Explore sample data
              </Button>
            </div>
          </section>

          <section aria-labelledby="freight-manual-heading" className="card p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Manual import</p>
            <h3 id="freight-manual-heading" className="mt-1 font-display text-lg font-semibold text-ink">
              Import synthetic CSV files
            </h3>
            <p className="mt-1 text-sm text-muted">
              Use this for your own test files. Choose the three CSV files below, then run the checks.
            </p>

            <div className="mt-4 max-w-xs">
              <Input
                id="freight-analysis-date"
                label="Analysis date"
                type="date"
                value={state.cutoff}
                onChange={(event) => dispatch({ type: 'SET_CUTOFF', cutoff: event.target.value })}
                hint="Records dated after this day are excluded."
              />
            </div>

          <div className="mt-6 space-y-4">
            {FILE_SLOTS.map((slot) => {
              const view = buildFileSelectionView({
                bytes: state.files[slot.key],
                name: state.inputNames[slot.key],
                rowCounts: state.lastValidResult?.rowCounts[slot.key] ?? null,
              });
              return (
                <div key={slot.key} className="rounded-[14px] border border-line bg-canvas p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{slot.label}</h3>
                      <p className="mt-0.5 text-xs text-muted">{slot.hint}</p>
                    </div>
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() =>
                        downloadFreightFile(
                          FREIGHT_TEMPLATES[slot.key].fileName,
                          FREIGHT_TEMPLATES[slot.key].csv,
                        )
                      }
                    >
                      Download template
                    </Button>
                  </div>
                  <div className="mt-3">
                    <FreightFilePicker
                      id={`freight-file-${slot.key}`}
                      label={slot.label}
                      hint={`Expected name: ${FREIGHT_SAMPLE_FILE_NAMES[slot.key]}`}
                      selected={view.selected}
                      displayName={view.displayName}
                      sizeText={view.sizeText}
                      rowCountText={view.rowCountText}
                      onSelect={(file) => handleFile(slot.key, file)}
                      onRemove={() => handleFile(slot.key, null)}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-xs text-muted">
            Each file can be up to 1 MB and 1,000 records.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              leftIcon={<UploadCloud className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={onAnalyze}
              disabled={state.loading}
              isLoading={state.loading}
              className="min-h-11"
            >
              Check data and analyse
            </Button>
            <Button
              variant="ghost"
              onClick={() => dispatch({ type: 'RESET' })}
              disabled={state.loading}
            >
              Start over
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">
            If a check fails, the message will tell you what to fix.
          </p>
          </section>
        </div>

        <div className="mt-6 space-y-4">
          {state.loading ? (
            <FreightStateNotice state={state} />
          ) : state.blocked ? (
            <>
              <FreightStateNotice state={state} />
              {state.lastValidResult !== null && (
                <FreightPreviousResultCard result={state.lastValidResult} />
              )}
            </>
          ) : state.lastValidResult !== null ? (
            <FreightStateNotice state={state} />
          ) : (
            <EmptyState
              title={hasAnyFile ? 'Files ready to check' : 'No files selected yet'}
              description={
                hasAnyFile
                  ? 'Choose Check data and analyse when you are ready.'
                  : 'Explore the built-in sample data above, or choose your own CSV files in Manual import.'
              }
              icon={<FileSpreadsheet className="h-5 w-5 text-muted" aria-hidden="true" />}
            />
          )}
        </div>

        {state.notice !== null && state.lastValidResult === null && state.blocked === null && !state.loading && (
          <p role="status" className="mt-4 text-sm text-muted">
            {state.notice}
          </p>
        )}
      </section>

      <aside className="lg:col-span-4" aria-labelledby="freight-import-notes-heading">
        <div className="card p-4 sm:p-5 lg:sticky lg:top-6">
          <h2 id="freight-import-notes-heading" className="font-display text-lg font-semibold text-ink">
            Before you start
          </h2>
          <ul className="mt-3 space-y-3 text-sm text-muted">
            <li>Files stay in this browser. Nothing is uploaded.</li>
            <li>Review items are candidates for a person to check, not confirmed losses.</li>
            <li>Invoice balances are amounts still to collect or pay, not profit adjustments.</li>
          </ul>
          <details className="mt-5 border-t border-line pt-4">
            <summary className="cursor-pointer text-sm font-semibold text-ink">Source details</summary>
            <ul className="mt-2 space-y-1 text-xs text-muted">
              {FILE_SLOTS.map((slot) => (
                <li key={slot.key}>
                  {slot.label}: {state.inputNames[slot.key] || 'No file selected'}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </aside>
    </div>
  );
}
