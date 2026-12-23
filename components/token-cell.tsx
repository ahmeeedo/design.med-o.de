/**
 * The table cells of component pages: a cell that holds only the name of a design token (`surface-raised`, `space-4`)
 * becomes a TokenName, with the color before a color token and a copy on click. Every other cell stays as
 * content.tsx renders it. The tables write the names without the prefix, as the token docs do in Figma.
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Code } from '@med-o/ui';
import { contentComponents } from './mdx/content';
import { TokenName } from './token-name';
import { getTokenDocs, type DocToken } from './tokens';

let tokens: Promise<Map<string, DocToken>> | undefined;

/** Every token by the name the tables use: "surface/raised" is `surface-raised`. */
const tokensByName = () =>
  (tokens ??= getTokenDocs().then(({ groups }) => new Map(groups.flatMap((group) => group.tokens).map((token) => [token.name.replaceAll('/', '-'), token]))));

const PlainCell = contentComponents.td as (props: { children?: ReactNode }) => ReactNode;

export async function TokenCell({ children }: { children?: ReactNode }) {
  const parts = Children.toArray(children).filter((part) => typeof part !== 'string' || part.trim() !== '');
  const only = parts.length === 1 && isValidElement<{ children: string }>(parts[0]) && parts[0].type === Code ? (parts[0] as ReactElement<{ children: string }>).props.children : undefined;
  const token = only ? (await tokensByName()).get(only) : undefined;
  if (!only || !token) return <PlainCell>{children}</PlainCell>;
  return (
    <td className="medo-table__cell--code" translate="no">
      <TokenName name={only} cssVar={token.cssVar} isColor={token.type === 'color'} />
    </td>
  );
}
