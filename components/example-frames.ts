/**
 * Finds the live examples of a content file that get “Show code”: every <Example>, <Variant> and
 * <ScreenExample>, in document order.
 * The position in that list is the id of an example. scripts/example-code.mjs writes the code of each id before the
 * build, and the remark plugin here hands the id to the block (component-example.tsx, variants.tsx), so both count
 * the same way. `noCode` on a block leaves it out: a drawing whose code helps nobody. Do and don't pairs get none: they are about words, not about code. No React; the script loads this
 * file directly in Node.
 */

interface Attribute {
  type: string;
  name?: string;
  value?: unknown;
}

/** An MDX element with what is used here; the types of mdast do not know the MDX nodes. */
export interface MdxElement {
  type: string;
  name?: string | null;
  attributes?: Attribute[];
  children?: MdxElement[];
  position?: { start: { offset?: number }; end: { offset?: number } };
}

const FRAMES = new Set(['Example', 'Variant', 'ScreenExample']);

/** The example blocks of a tree, in document order. */
export function exampleFrames(tree: MdxElement): MdxElement[] {
  const found: MdxElement[] = [];
  const walk = (node: MdxElement) => {
    if (node.name && FRAMES.has(node.name)) found.push(node);
    else node.children?.forEach(walk);
  };
  walk(tree);
  return found;
}

/** The component a <ScreenExample> names: it stands in a page of its own, so the block has no children. */
export const screenOf = (frame: MdxElement) => (frame.name === 'ScreenExample' ? String(frame.attributes?.find((attribute) => attribute.name === 'component')?.value) : undefined);

/** Whether a block says that its code helps nobody. */
export const hasNoCode = (frame: MdxElement) => frame.attributes?.some((attribute) => attribute.name === 'noCode') ?? false;

/** Remark plugin: `codeId` ("dialog/3") on every example block of a page, for the button that loads its code. */
export function remarkExampleCode({ page }: { page: string }) {
  return (tree: unknown) => {
    exampleFrames(tree as MdxElement).forEach((frame, index) => {
      if (hasNoCode(frame)) return;
      frame.attributes = [...(frame.attributes ?? []), { type: 'mdxJsxAttribute', name: 'codeId', value: `${page}/${index + 1}` }];
    });
  };
}
