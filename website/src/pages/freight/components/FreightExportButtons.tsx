import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { buildFreightExports, type FreightExportName, type FreightRunResult } from '../../../freight/index';
import { downloadFreightFile } from '../freightDownload';

const EXPORT_LABELS: Record<FreightExportName, string> = {
  summary: 'Overview CSV',
  jobs: 'Jobs CSV',
  findings: 'Review items CSV',
  diagnostics: 'Data checks CSV',
  invoiceBalances: 'Invoice balances CSV',
};

export function FreightExportButtons({ lastValidResult }: { lastValidResult: FreightRunResult }) {
  const exports = useMemo(() => buildFreightExports(lastValidResult), [lastValidResult]);

  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {exports.map((exportFile) => (
        <li key={exportFile.name}>
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            leftIcon={<Download className="h-4 w-4 shrink-0" aria-hidden="true" />}
            onClick={() => downloadFreightFile(exportFile.fileName, exportFile.csv)}
          >
            {EXPORT_LABELS[exportFile.name]}
          </Button>
          <p className="mt-1 text-xs text-muted">{exportFile.fileName}</p>
        </li>
      ))}
    </ul>
  );
}
