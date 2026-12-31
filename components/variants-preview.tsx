/**
 * The variants of a component page alone, without the docs around them: what Create shows in its frame for one
 * component (<page>/preview, see component-route.tsx). The whole Guidelines file is read as on its docs page, so every
 * example keeps its number and with it its code and the picture of its open overlay; then only the <Variants> blocks
 * stay.
 */
import type { MDXComponents } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';
import { evaluate } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';
import { Stack } from '@med-o/ui';
import { Preview } from './create/preview';
import { mdxOf, type DocPage } from './docs-content';
import { remarkExampleCode, type MdxElement } from './example-frames';

/** Remark plugin: keeps the <Variants> blocks of a page and drops the rest. */
const remarkVariantsOnly = () => (tree: unknown) => {
  const root = tree as MdxElement;
  root.children = root.children?.filter((node) => node.name === 'Variants');
};

export async function VariantsPreview({ doc, components }: { doc: DocPage; components: MDXComponents }) {
  const { default: Content } = await evaluate(mdxOf(doc), {
    ...runtime,
    remarkPlugins: [remarkGfm, [remarkExampleCode, { page: doc.slug }], remarkVariantsOnly],
  });
  return (
    <Preview>
      <Stack gap="group">
        <Stack gap="inline">
          <h1 className="medo-text-heading-xl">{doc.title}</h1>
          <p className="medo-text-body-lg medo-text-secondary">{doc.summary}</p>
        </Stack>
        <Content components={components} />
      </Stack>
    </Preview>
  );
}
