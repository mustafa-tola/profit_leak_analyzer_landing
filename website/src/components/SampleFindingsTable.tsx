import { sourceTraceSample } from '../data/sampleReport';

export function SampleFindingsTable() {
  return (
    <table className="mt-5 w-full table-fixed border-collapse border border-line bg-surface text-left text-sm">
      <caption className="sr-only">Sample findings with example references, sources and provisional group totals</caption>
      <thead className="bg-canvas text-xs uppercase tracking-wide text-muted">
        <tr>
          <th scope="col" className="px-3 py-3">Finding and source</th>
          <th scope="col" className="w-32 px-3 py-3 text-right sm:w-36">Amount</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {sourceTraceSample.map(row => (
          <tr key={row.reference} className="align-top">
            <th scope="row" className="px-3 py-3 font-medium text-ink [overflow-wrap:anywhere]">
              {row.rule}
              <span className="mt-1 block font-mono text-xs font-normal text-muted">{row.reference}</span>
              <span className="block text-xs font-normal text-muted">{row.source}</span>
            </th>
            <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink [overflow-wrap:anywhere]">{row.amount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
