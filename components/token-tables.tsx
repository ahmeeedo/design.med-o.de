/**
 * Token tables for foundation pages (Figma Foundation · Colors · Tokens 134:4781): one StaticTable variant="content"
 * per section, server-rendered from @med-o/design-tokens. Usage is the first sentence of the token's own
 * description. Only the copy of a token name reaches the browser.
 *
 * Color groups: Light · Dark · Token · Light → Dark · Usage. The swatches show the token itself in a data-theme
 * scope, so they are never a copied color; Light → Dark names the palette steps behind the token, or the value for
 * palette tokens, which do not change with the theme.
 * Every other group (space, size, radius, typography, motion, layer …): Token · Value · Usage. A dimension in rem
 * also shows its px at the 16 px root; a value that changes with the theme shows "Light → Dark". The same layout as
 * the color tables, without swatches: the value is the fact to look up, and the foundation page shows it in use.
 */
import { StaticTable } from '@med-o/ui';
import { Swatch } from './color-samples';
import { TokenName } from './token-name';
import { getTokenGroup, type DocToken } from './tokens';

/** The name of a token, with a copy of its CSS variable on press, as in the tables of the component pages. */
export const TokenNameCell = ({ token }: { token: DocToken }) => (
  <td className="medo-table__cell--code" translate="no">
    <TokenName name={token.name} cssVar={token.cssVar} isColor={false} />
  </td>
);

function lightToDark(token: DocToken) {
  if (!token.ref) return String(token.light);
  // A token that is the same in both modes, or follows another one, names it once.
  const dark = token.darkRef ?? token.ref;
  return dark === token.ref ? token.ref : `${token.ref} / ${dark}`;
}

/** The first sentence of a description: the rest explains details the token table does not need. */
const usage = (description = '') => /^.*?[.!?](?=\s|$)/.exec(description)?.[0] ?? description;

/** "1.5rem" becomes "1.5rem (24 px)"; other values as they are. */
function displayValue(value: string | number) {
  const text = String(value);
  const rem = /^(-?\d*\.?\d+)rem$/.exec(text);
  return rem ? `${text} (${Number(rem[1]) * 16} px)` : text;
}

const valueOf = (token: DocToken) =>
  token.dark === token.light ? displayValue(token.light) : `${displayValue(token.light)} / ${displayValue(token.dark)}`;

export interface TokenTableProps {
  /**
   * Token groups as in the token docs: "surface", "text", "slate" … for colors; "space", "size", "radius",
   * "typography", "motion", "layer" … for the rest. A table lists one kind: color groups their color tokens, other
   * groups their other tokens.
   */
  groups: string[];
  /** Names the table for screen readers, e.g. "Surface tokens". */
  label: string;
  /** Only tokens whose name starts with one of these, e.g. ['size-icon'] from the size group. */
  only?: string[];
}

export async function TokenTable({ groups, label, only }: TokenTableProps) {
  const all = (await Promise.all(groups.map(getTokenGroup)))
    .flatMap((group) => group.tokens)
    .filter((t) => !only || only.some((prefix) => t.name === prefix || t.name.startsWith(`${prefix}-`)));
  const colors = all.filter((t) => t.type === 'color');
  if (!colors.length) return <ValueTable tokens={all} label={label} groups={groups} />;
  const tokens = colors;

  return (
    <StaticTable variant="content" caption={label} captionHidden>
      <thead>
        <tr>
          <th scope="col">Light</th>
          <th scope="col">Dark</th>
          <th scope="col">Token</th>
          <th scope="col">Light / Dark</th>
          <th scope="col">Usage</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token.name}>
            <td>
              <Swatch token={token} theme="light" />
            </td>
            <td>
              <Swatch token={token} theme="dark" />
            </td>
            <TokenNameCell token={token} />
            <td className="medo-table__cell--code medo-text-secondary">{lightToDark(token)}</td>
            <td className="medo-text-secondary">{usage(token.description)}</td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** Tokens without a color: Token · Value · Usage. */
function ValueTable({ tokens, label, groups }: { tokens: DocToken[]; label: string; groups: string[] }) {
  if (!tokens.length) throw new Error(`Token table "${label}": the groups ${groups.join(', ')} hold no tokens for this filter`);
  return (
    <StaticTable variant="content" caption={label} captionHidden>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Value</th>
          <th scope="col">Usage</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token.name}>
            <TokenNameCell token={token} />
            <td className="medo-table__cell--code medo-text-secondary">{valueOf(token)}</td>
            <td className="medo-text-secondary">{usage(token.description)}</td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}
