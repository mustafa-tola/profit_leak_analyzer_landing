import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { buildFreightExports, type FreightExportName, type FreightRunResult } from '../../../freight/index';
import { useTranslation, type MessageKey } from '../../../i18n/useTranslation';
import { downloadFreightFile } from '../freightDownload';

const EXPORT_LABEL_KEYS: Record<FreightExportName, MessageKey> = {
  summary: 'freight.exports.labels.summary',
  jobs: 'freight.exports.labels.jobs',
  findings: 'freight.exports.labels.findings',
  diagnostics: 'freight.exports.labels.diagnostics',
  invoiceBalances: 'freight.exports.labels.invoiceBalances',
};

export function FreightExportButtons({ lastValidResult }: { lastValidResult: FreightRunResult }) {
  const t = useTranslation();
  const exports = useMemo(() => buildFreightExports(lastValidResult), [lastValidResult]);

  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {exports.map((exportFile) => (
        <li key={exportFile.name}>
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            startIcon={<Download className="h-4 w-4 shrink-0" aria-hidden="true" />}
            onClick={() => downloadFreightFile(exportFile.fileName, exportFile.csv)}
          >
            {t(EXPORT_LABEL_KEYS[exportFile.name])}
          </Button>
          <p className="mt-1 text-xs text-muted">{exportFile.fileName}</p>
        </li>
      ))}
    </ul>
  );
}
