import { UploadCloud } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTranslation } from '../../../i18n/useTranslation';

export interface FreightFilePickerProps {
  id: string;
  label: string;
  hint: string;
  displayName: string;
  sizeText: string;
  rowCountText: string;
  selected: boolean;
  onSelect: (file: File) => void | Promise<void>;
  onRemove: () => void;
}

export function FreightFilePicker({
  id,
  label,
  hint,
  displayName,
  sizeText,
  rowCountText,
  selected,
  onSelect,
  onRemove,
}: FreightFilePickerProps) {
  const t = useTranslation();
  const hintId = `${id}-hint`;

  return (
    <div>
      <label id={`${id}-label`} htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept=".csv,text/csv"
        aria-label={
          selected
            ? t('freight.filePicker.ariaReplace', { label, name: displayName })
            : t('freight.filePicker.ariaChoose', { label })
        }
        aria-describedby={hintId}
        className="peer sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0] ?? null;
          event.currentTarget.value = '';
          if (file !== null) void onSelect(file);
        }}
      />
      <label
        htmlFor={id}
        className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[9px] border border-line bg-canvas px-3 py-2 text-sm text-ink shadow-sm transition-colors hover:bg-subtle/60 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ink"
      >
        <span className="inline-flex min-w-0 items-center gap-2 font-medium">
          <UploadCloud className="h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
          <span className="truncate">
            {selected ? t('freight.filePicker.replace') : t('freight.filePicker.choose')}
          </span>
        </span>
        {selected && (
          <span className="money shrink-0 text-xs text-muted">{sizeText}</span>
        )}
      </label>
      <p id={hintId} className="form-hint">{hint}</p>
      <div className="mt-2 flex min-h-11 flex-wrap items-center gap-2">
        {selected ? (
          <>
            <p className="min-w-0 truncate text-sm text-ink">
              {displayName}
              {sizeText !== '' && <span className="money text-muted"> · {sizeText}</span>}
            </p>
            <Button variant="text" size="sm" onClick={onRemove}>
              {t('freight.filePicker.remove')}
            </Button>
          </>
        ) : (
          <p className="text-xs text-muted">{rowCountText}</p>
        )}
      </div>
      {selected && <p className="text-xs text-muted">{rowCountText}</p>}
    </div>
  );
}
