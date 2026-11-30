import type { Dispatch } from 'react';
import { FileSpreadsheet, Loader2, UploadCloud } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import type { FreightFileKey } from '../../../freight/index';
import { FREIGHT_STATUS_BANNERS } from '../freightFormat';
import { downloadFreightFile } from '../freightDownload';
import {
  FREIGHT_SAMPLE_FILE_NAMES,
  FREIGHT_TEMPLATES,
  loadFreightSample,
} from '../freightSamples';
import {
  FreightPreviousResultCard,
  FreightStateNotice,
} from '../components/FreightPresentation';
import type { FreightAction, FreightState } from '../freightState';

const FILE_SLOTS: ReadonlyArray<{
  key: FreightFileKey;
  label: string;
  hint: string;
}> = [
  { key: 'jobs', label: 'Jobs', hint: 'One row for each freight job.' },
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

  return (
    <div className="grid gap-6 lg:grid-cols-12" aria-busy={state.loading}>
      <section className="lg:col-span-8" aria-labelledby="freight-import-heading">
        <h2 id="freight-import-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
          Load freight data
        </h2>
        <p className="mt-1 text-sm text-muted">
          Use the sample data or choose three CSV files. Nothing is uploaded.
        </p>

        <div className="card mt-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[12rem] flex-1">
              <Input
                id="freight-analysis-date"
                label="Analysis date"
                type="date"
                value={state.cutoff}
                onChange={(event) => dispatch({ type: 'SET_CUTOFF', cutoff: event.target.value })}
                hint="Records dated after this day are excluded."
              />
            </div>
            <Button
              variant="secondary"
              leftIcon={<FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={loadSample}
            >
              Load sample data
            </Button>
          </div>

          <div className="mt-6 space-y-5">
            {FILE_SLOTS.map((slot) => (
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
                  <Input
                    id={`freight-file-${slot.key}`}
                    label={`Choose file for ${slot.label}`}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(event) =>
                      void handleFile(slot.key, event.target.files?.[0] ?? null)
                    }
                    hint={`Expected name: ${FREIGHT_SAMPLE_FILE_NAMES[slot.key]}`}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {state.inputNames[slot.key] !== '' && (
                    <p className="text-xs text-muted">Selected: {state.inputNames[slot.key]}</p>
                  )}
                  {state.files[slot.key] !== null && (
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() => handleFile(slot.key, null)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-muted">Up to 1 MB and 1,000 data rows per file.</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              leftIcon={<UploadCloud className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={onAnalyze}
              disabled={state.loading}
              isLoading={state.loading}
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
        </div>

        <div className="mt-6 space-y-4">
          {state.loading ? (
            <div
              role="status"
              aria-busy="true"
              className="flex items-center gap-3 rounded-[14px] border border-accent/30 bg-accent-soft px-4 py-3.5 text-sm text-accent-ink"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              <span>{FREIGHT_STATUS_BANNERS.loading}</span>
            </div>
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
              title={FREIGHT_STATUS_BANNERS.empty}
              description="Load the sample data or choose your own files, then run the checks."
              icon={<FileSpreadsheet className="h-5 w-5 text-muted" aria-hidden="true" />}
              action={
                <Button variant="secondary" onClick={loadSample}>
                  Load sample data
                </Button>
              }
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
        <div className="card p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 id="freight-import-notes-heading" className="font-display text-lg font-semibold text-ink">
            Before you start
          </h2>
          <ul className="mt-3 space-y-3 text-sm text-muted">
            <li>• The files stay in this browser. No financial data is sent anywhere.</li>
            <li>• The sample uses twelve made-up jobs so you can try the full flow.</li>
            <li>• Review items are candidates for a person to check, not confirmed losses.</li>
            <li>• Invoice balances are amounts still to collect or pay, not profit adjustments.</li>
          </ul>
          <Alert variant="info" className="mt-5">
            If a file is rejected, the message will say what to correct. A failed run never replaces a
            previous successful analysis.
          </Alert>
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
          <p className="mt-4 text-xs text-muted">
            Data checks run in your browser only when you choose to analyse.
          </p>
        </div>
      </aside>
    </div>
  );
}
