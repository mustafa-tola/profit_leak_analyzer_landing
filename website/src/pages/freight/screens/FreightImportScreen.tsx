import type { Dispatch } from 'react';
import { FileSpreadsheet, UploadCloud } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import type { FreightFileKey } from '../../../freight/index';
import { indexedKey, useTranslation } from '../../../i18n/useTranslation';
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
  slotIndex: number;
}> = [
  { key: 'jobs', slotIndex: 0 },
  { key: 'customerTransactions', slotIndex: 1 },
  { key: 'supplierTransactions', slotIndex: 2 },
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
  const t = useTranslation();
  const slotLabel = (slotIndex: number) => t(indexedKey('freight.import.slots', slotIndex, '.label'));
  const slotHint = (slotIndex: number) => t(indexedKey('freight.import.slots', slotIndex, '.hint'));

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
          {t('freight.import.heading')}
        </h2>
        <p className="mt-1 text-sm text-muted">{t('freight.import.intro')}</p>

        <div className="mt-5 space-y-4">
          <section aria-labelledby="freight-sample-heading" className="rounded-[14px] border border-accent/30 bg-accent-soft/20 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink">
                  {t('freight.import.sampleEyebrow')}
                </p>
                <h3 id="freight-sample-heading" className="mt-1 font-display text-lg font-semibold text-ink">
                  {t('freight.import.sampleHeading')}
                </h3>
                <p className="mt-1 text-sm text-muted">{t('freight.import.sampleBody')}</p>
              </div>
              <Button
                startIcon={<FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />}
                onClick={loadSample}
                className="min-h-11 shrink-0"
              >
                {t('freight.import.sampleButton')}
              </Button>
            </div>
          </section>

          <section aria-labelledby="freight-manual-heading" className="card p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
              {t('freight.import.manualEyebrow')}
            </p>
            <h3 id="freight-manual-heading" className="mt-1 font-display text-lg font-semibold text-ink">
              {t('freight.import.manualHeading')}
            </h3>
            <p className="mt-1 text-sm text-muted">{t('freight.import.manualBody')}</p>

            <div className="mt-4 max-w-xs">
              <Input
                id="freight-analysis-date"
                label={t('freight.import.analysisDateLabel')}
                type="date"
                value={state.cutoff}
                onChange={(event) => dispatch({ type: 'SET_CUTOFF', cutoff: event.target.value })}
                hint={t('freight.import.analysisDateHint')}
              />
            </div>

          <div className="mt-6 space-y-4">
            {FILE_SLOTS.map((slot) => {
              const label = slotLabel(slot.slotIndex);
              const view = buildFileSelectionView(
                {
                  bytes: state.files[slot.key],
                  name: state.inputNames[slot.key],
                  rowCounts: state.lastValidResult?.rowCounts[slot.key] ?? null,
                },
                t,
              );
              return (
                <div key={slot.key} className="rounded-[14px] border border-line bg-canvas p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{label}</h3>
                      <p className="mt-0.5 text-xs text-muted">{slotHint(slot.slotIndex)}</p>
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
                      {t('freight.import.downloadTemplate')}
                    </Button>
                  </div>
                  <div className="mt-3">
                    <FreightFilePicker
                      id={`freight-file-${slot.key}`}
                      label={label}
                      hint={t('freight.import.expectedName', {
                        name: FREIGHT_SAMPLE_FILE_NAMES[slot.key],
                      })}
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

          <p className="mt-5 text-xs text-muted">{t('freight.import.fileLimits')}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              startIcon={<UploadCloud className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={onAnalyze}
              disabled={state.loading}
              isLoading={state.loading}
              className="min-h-11"
            >
              {t('freight.import.checkData')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => dispatch({ type: 'RESET' })}
              disabled={state.loading}
            >
              {t('freight.import.startOver')}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">{t('freight.import.failHint')}</p>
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
              title={hasAnyFile ? t('freight.import.emptyWithFiles') : t('freight.import.emptyNoFiles')}
              description={
                hasAnyFile
                  ? t('freight.import.emptyWithFilesDescription')
                  : t('freight.import.emptyNoFilesDescription')
              }
              icon={<FileSpreadsheet className="h-5 w-5 text-muted" aria-hidden="true" />}
            />
          )}
        </div>

        {state.notice !== null && state.lastValidResult === null && state.blocked === null && !state.loading && (
          <p role="status" className="mt-4 text-sm text-muted">
            {t(state.notice)}
          </p>
        )}
      </section>

      <aside className="lg:col-span-4" aria-labelledby="freight-import-notes-heading">
        <div className="card p-4 sm:p-5 lg:sticky lg:top-6">
          <h2 id="freight-import-notes-heading" className="font-display text-lg font-semibold text-ink">
            {t('freight.import.notesHeading')}
          </h2>
          <ul className="mt-3 space-y-3 text-sm text-muted">
            <li>{t('freight.import.note1')}</li>
            <li>{t('freight.import.note2')}</li>
            <li>{t('freight.import.note3')}</li>
          </ul>
          <details className="mt-5 border-t border-line pt-4">
            <summary className="cursor-pointer text-sm font-semibold text-ink">
              {t('freight.import.sourceDetails')}
            </summary>
            <ul className="mt-2 space-y-1 text-xs text-muted">
              {FILE_SLOTS.map((slot) => (
                <li key={slot.key}>
                  {slotLabel(slot.slotIndex)}:{' '}
                  {state.inputNames[slot.key] || t('freight.import.noFileSelected')}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </aside>
    </div>
  );
}
