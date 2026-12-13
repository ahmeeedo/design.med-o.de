/**
 * Samples of the Long content foundation (content/docs/foundations/long-content.mdx). Server components only: the
 * live parts are library components that the foundations map loads anyway, so this file adds no client code.
 */
import { StaticTable } from '@med-o/ui';

const NAME = 'Maximiliane Alexandra von Hohenzollern-Sigmaringen-Wartenberg';
const COMPOUND = 'Krankenversicherungsbeitragsrückerstattungsantrag';

/** Amounts as the locale writes them, with the unit: 1.234.567,89 € in German. */
const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

/** A missing value: an en dash for the eye, words for screen readers. */
function NoValue() {
  return (
    <>
      <span aria-hidden="true">–</span>
      <span className="medo-visually-hidden">No value</span>
    </>
  );
}

/**
 * The difficult set in a data table: a long name and a German compound wrap, the invoice ID stays on one line, the
 * amount is right-aligned with tabular figures, missing values read as words. Narrower than the table, the frame
 * scrolls – the page does not. The docs column is medo-prose, which breaks words anywhere; a table in an app has no such
 * parent, so the sample resets overflow-wrap to show the table as it behaves there (words whole, the frame scrolls).
 */
export function LongContentTable() {
  return (
    <StaticTable caption="Refunds" style={{ overflowWrap: 'normal' }}>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Invoice</th>
          <th scope="col">Request</th>
          <th scope="col" className="medo-table__cell--number">
            Amount
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">{NAME}</th>
          <td className="medo-table__cell--nowrap">INV-2026-0980</td>
          <td lang="de">{COMPOUND}</td>
          <td className="medo-table__cell--number">{euro.format(1234567.89)}</td>
        </tr>
        <tr>
          <th scope="row">Anna Müller</th>
          <td className="medo-table__cell--nowrap">INV-2026-0981</td>
          <td>
            <NoValue />
          </td>
          <td className="medo-table__cell--number">
            <NoValue />
          </td>
        </tr>
      </tbody>
    </StaticTable>
  );
}
