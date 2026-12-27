import { useLocale } from '../i18n/localeContext';
import { sourceTraceSample } from '../data/sampleReport';
import { useTranslation, type MessageKey } from '../i18n/useTranslation';

const ruleNames: Record<string, MessageKey> = {
  'Settlement delay': 'workspace.dashboard.rules.sd02.name',
  'Payout variance': 'workspace.dashboard.rules.pv07.name',
  'Unexpected return fee': 'workspace.dashboard.rules.ch03.name',
  'Unsupported surcharge': 'workspace.dashboard.rules.ch05.name',
};

export function SampleFindingsTable() {
  const t = useTranslation();
  const { locale } = useLocale();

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
              {locale !== 'en' && ruleNames[row.rule] ? t(ruleNames[row.rule]) : row.rule}
              <span className="mt-1 block font-mono text-xs font-normal text-muted"><bdi dir="ltr">{row.reference}</bdi></span>
              <span className="block text-xs font-normal text-muted">{row.source}</span>
            </th>
            <td className="px-3 py-3 text-end font-semibold tabular-nums text-ink [overflow-wrap:anywhere]"><bdi dir="ltr">{row.amount}</bdi></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
