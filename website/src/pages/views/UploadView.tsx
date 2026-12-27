import React, { useRef, useState } from 'react';
import { FileSpreadsheet, Play, RefreshCw, Upload } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { indexedKey, useTranslation, type MessageKey } from '../../i18n/useTranslation';

interface UploadViewProps {
  onAnalyze: (form: FormData) => Promise<void>;
  uploading?: boolean;
}

type SlotKey = 'orders_file' | 'shipments_file' | 'settlements_file' | 'allocations_file';

const SLOTS: Array<{
  key: SlotKey;
  index: number;
  required: boolean;
  labelKey: MessageKey;
  hintKey: MessageKey;
}> = [
  {
    key: 'orders_file',
    index: 0,
    required: true,
    labelKey: 'workspace.views.uploadView.slots[0].label',
    hintKey: 'workspace.views.uploadView.slots[0].hint',
  },
  {
    key: 'shipments_file',
    index: 1,
    required: true,
    labelKey: 'workspace.views.uploadView.slots[1].label',
    hintKey: 'workspace.views.uploadView.slots[1].hint',
  },
  {
    key: 'settlements_file',
    index: 2,
    required: true,
    labelKey: 'workspace.views.uploadView.slots[2].label',
    hintKey: 'workspace.views.uploadView.slots[2].hint',
  },
  {
    key: 'allocations_file',
    index: 3,
    required: false,
    labelKey: 'workspace.views.uploadView.slots[3].label',
    hintKey: 'workspace.views.uploadView.slots[3].hint',
  },
];

export function UploadView({ onAnalyze, uploading = false }: UploadViewProps) {
  const t = useTranslation();
  const [files, setFiles] = useState<Partial<Record<SlotKey, File>>>({});
  const [fileErrors, setFileErrors] = useState<Partial<Record<SlotKey, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const inputs = {
    orders_file: useRef<HTMLInputElement>(null),
    shipments_file: useRef<HTMLInputElement>(null),
    settlements_file: useRef<HTMLInputElement>(null),
    allocations_file: useRef<HTMLInputElement>(null),
  } as const;

  const setFile = (key: SlotKey, file: File | undefined) => {
    const invalid = file && !file.name.toLowerCase().endsWith('.csv');
    setFileErrors((previous) => ({
      ...previous,
      [key]: invalid ? t('workspace.views.uploadView.invalidFileError') : undefined,
    }));
    const input = inputs[key].current;
    if ((!file || invalid) && input) input.value = '';
    setFiles((prev) => {
      const next = { ...prev };
      if (file && !invalid) next[key] = file;
      else delete next[key];
      return next;
    });
    setError(null);
  };

  const reset = () => {
    setFiles({});
    setFileErrors({});
    setError(null);
    (Object.keys(inputs) as SlotKey[]).forEach((k) => {
      const el = inputs[k].current;
      if (el) el.value = '';
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || submitting.current) return;
    if (Object.values(fileErrors).some(Boolean)) {
      setError(t('workspace.views.uploadView.unsupportedFileError'));
      return;
    }
    const missing = SLOTS.filter((s) => s.required && !files[s.key]).map((s) => t(s.labelKey));
    if (missing.length) {
      setError(t('workspace.views.uploadView.missingFilesError', { files: missing.join(', ') }));
      return;
    }
    const form = new FormData();
    (Object.keys(files) as SlotKey[]).forEach((k) => {
      const f = files[k];
      if (f) form.set(k, f);
    });
    submitting.current = true;
    try {
      await onAnalyze(form);
      setFiles({});
      setError(null);
      (Object.keys(inputs) as SlotKey[]).forEach((k) => {
        const el = inputs[k].current;
        if (el) el.value = '';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('workspace.views.uploadView.analysisFailed'));
    } finally {
      submitting.current = false;
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-6">
      <div className="space-y-5">
        <div className="flex flex-col gap-1 border-b border-line pb-4">
          <ol className="flex items-center gap-4 text-xs font-medium text-muted sm:gap-8">
            <li className="flex items-center gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full action-fill">1</span><span className="font-bold text-accent-ink">{t('workspace.views.uploadView.steps.upload')}</span></li>
            <span className="h-px w-8 bg-line" aria-hidden="true" />
            <li className="flex items-center gap-2 opacity-60"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line">2</span><span>{t('workspace.views.uploadView.steps.validate')}</span></li>
            <span className="h-px w-8 bg-line" aria-hidden="true" />
            <li className="flex items-center gap-2 opacity-60"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line">3</span><span>{t('workspace.views.uploadView.steps.analyze')}</span></li>
          </ol>
          <p className="mt-2 text-sm font-medium text-ink">{t('workspace.views.uploadView.heading')}</p>
        </div>

        <Alert variant="warn" title={t('workspace.views.uploadView.requirementsTitle')}>
          {t('workspace.views.uploadView.requirementsBeforeCode')}<code className="font-mono">seller_id</code>{t('workspace.views.uploadView.requirementsAfterCode')}
        </Alert>

        {error && (
          <Alert variant="error" title={t('workspace.views.uploadView.uploadErrorTitle')}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            {SLOTS.map((slot) => {
              const slotLabel = t(slot.labelKey);
              const file = files[slot.key];
              const fileError = fileErrors[slot.key];
              return (
                <div key={slot.key} className="card p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">
                        {slotLabel}{' '}
                        {slot.required ? <span className="text-danger">*</span> : <span className="text-xs font-normal text-muted">{t('workspace.views.uploadView.optional')}</span>}
                      </p>
                      <p className="mt-0.5 text-sm text-muted">{t(slot.hintKey)}</p>
                      {fileError && <p id={`${slot.key}-error`} role="alert" className="mt-2 text-sm font-medium text-danger">{fileError}</p>}
                      {file && (
                        <p className="mt-2 flex items-center gap-2 text-sm text-ink">
                          <FileSpreadsheet className="h-4 w-4 text-accent-ink" aria-hidden="true" />
                          <span className="truncate font-medium">{file.name}</span>
                          <span className="shrink-0 text-muted">({(file.size / 1024).toFixed(1)} KB)</span>
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <input
                        ref={inputs[slot.key]}
                        type="file"
                        accept=".csv,text/csv"
                        className="sr-only"
                        aria-label={slotLabel}
                        aria-invalid={Boolean(fileError)}
                        aria-describedby={fileError ? `${slot.key}-error` : undefined}
                        onChange={(e) => setFile(slot.key, e.target.files?.[0])}
                      />
                      <Button type="button" variant="ghost" size="sm" aria-describedby={fileError ? `${slot.key}-error` : undefined} startIcon={<Upload className="h-4 w-4" aria-hidden="true" />} onClick={() => inputs[slot.key].current?.click()}>
                        {file ? t('workspace.views.uploadView.changeFile') : t('workspace.views.uploadView.chooseFile')}
                      </Button>
                      {file && (
                        <button type="button" className="text-sm font-medium text-muted hover:text-danger" onClick={() => setFile(slot.key, undefined)}>
                          {t('workspace.views.uploadView.remove')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" variant="primary" size="lg" isLoading={uploading} disabled={uploading} startIcon={<Play className="h-4 w-4" aria-hidden="true" />}>
              {uploading ? t('workspace.views.uploadView.analyzing') : t('workspace.views.uploadView.validateAndAnalyze')}
            </Button>
            <Button type="button" variant="ghost" size="lg" onClick={reset} disabled={uploading} startIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
              {t('workspace.views.uploadView.reset')}
            </Button>
          </div>
        </form>
      </div>

      <aside className="space-y-5">
        <div className="rounded-lg border border-line bg-surface p-5 shadow-soft">
          <h2 className="font-display text-base font-semibold text-ink sm:text-lg">{t('workspace.views.uploadView.howItWorks')}</h2>
          <div className="mt-4 space-y-4 text-sm">
            {[0, 1, 2].map((index) => (
              <div key={index}>
                <p className="font-medium text-ink">{t(indexedKey('workspace.views.uploadView.guide', index, '.title'))}</p>
                <p className="text-muted">{t(indexedKey('workspace.views.uploadView.guide', index, '.description'))}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5 shadow-soft">
          <h2 className="font-display text-base font-semibold text-ink">{t('workspace.views.uploadView.needSampleData')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {t('workspace.views.uploadView.sampleDataBefore')}<code className="rounded bg-subtle px-1 py-0.5 text-ink">n8n/sample-data/PLA_Realistic_Mixed_Stress/</code>{t('workspace.views.uploadView.sampleDataAfter')}
          </p>
        </div>
      </aside>
    </div>
  );
}
