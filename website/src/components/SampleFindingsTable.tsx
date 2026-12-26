import { sourceTraceSample } from '../data/sampleReport';
import { useTranslation } from '../i18n/useTranslation';

export function SampleFindingsTable() {
  const t = useTranslation();

  return (
    <table className="mt-5 w-full table-fixed border-collapse border border-line bg-surface text-start text-sm">
      <caption className="sr-only">{t('productDemo.table.caption')}</caption>
      <thead className="bg-canvas text-xs uppercase tracking-wide text-muted">
        <tr>
          <th scope="col" className="px-3 py-3">{t('productDemo.table.findingAndSource')}</th>
          <th scope="col" className="w-32 px-3 py-3 text-end sm:w-36">{t('productDemo.table.amount')}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {sourceTraceSample.map((row) => (
          <tr key={row.reference} className="align-top">
            <th scope="row" className="px-3 py-3 font-medium text-ink [overflow-wrap:anywhere]">
              {row.rule}
              <span className="mt-1 block font-mono text-xs font-normal text-muted">{row.reference}</span>
              <span className="block text-xs font-normal text-muted">{row.source}</span>
            </th>
            <td className="px-3 py-3 text-end font-semibold tabular-nums text-ink [overflow-wrap:anywhere]">{row.amount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
