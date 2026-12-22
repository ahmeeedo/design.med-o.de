/**
 * The base MDX map: how plain Markdown renders on a page. Every section is medo-prose, so headings, paragraphs and
 * spacing come from the library; lists, links, inline code and code blocks are the components. Fenced code is
 * highlighted here, in a server component at build time – no highlighting code reaches the browser. Pages start at
 * "##": the page title is the h1 of the hero.
 *
 * MDX maps, one file each in components/mdx/. A route passes one map to DocsPage, and Next ships the client code of
 * every component in that map on every page of the route – so each map holds only what its pages use:
 *   prose.tsx        proseComponents: running text only, no code blocks. The legal pages.
 *   base.tsx         baseComponents: prose plus code blocks, code tabs and the install command. Overview pages.
 *   content.tsx      contentComponents: base plus tables, cards and grids. Guides.
 *   <area>.tsx       <area>Components: content plus the blocks of one area, added with the area's first page –
 *                    patterns.tsx (spec images, related components, lists and badges), foundations.tsx (token tables),
 *                    components.tsx (Playground and the component blocks). Spread the map it builds on, then add.
 *
 * Authoring, for copying into new pages:
 *
 *   A code block. Optional after the language: title="file name" and lineNumbers.
 *     ```css title="main.css" lineNumbers
 *     @import "@med-o/design-tokens/css/tokens.css";
 *     ```
 *
 *   The same code in variants (CodeBlockTabs, 2–4 tabs): fenced blocks inside <CodeTabs>, each titled with its tab
 *   label. `label` names the tab list for screen readers. Keep a blank line after the opening and before the closing
 *   tag, so the blocks stay Markdown – real fenced code that the sample check can find.
 *     <CodeTabs label="Build tool">
 *
 *     ```tsx title="Next.js"
 *     …
 *     ```
 *
 *     ```tsx title="Vite"
 *     …
 *     ```
 *
 *     </CodeTabs>
 *
 *   The install command for npm, pnpm and yarn (components/install.tsx): <Install packages="@med-o/ui" />
 */
import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import { CodeBlock, CodeBlockTabs } from '@med-o/ui';
import { highlight } from '@med-o/ui/highlight';
import { Install } from '../install';
import { proseComponents } from './prose';

export type Language = Parameters<typeof highlight>[1];

/** A fenced block as MDX hands it over: <pre> around <code class="language-…" metastring="…">. */
export interface FencedCode {
  code: string;
  language: string;
  title?: string;
  lineNumbers: boolean;
}

type CodeElementProps = { className?: string; metastring?: string; children?: ReactNode };

/** Reads code, language and the meta options (title, lineNumbers) of one fenced block. */
export function fencedCode(pre: ReactNode): FencedCode {
  const element = isValidElement<{ children?: ReactNode }>(pre) ? pre.props.children : undefined;
  const props = isValidElement<CodeElementProps>(element) ? element.props : {};
  const meta = props.metastring ?? '';
  return {
    code: typeof props.children === 'string' ? props.children.replace(/\n$/, '') : '',
    language: /language-([\w-]+)/.exec(props.className ?? '')?.[1] ?? 'text',
    title: /(?:^|\s)title="([^"]*)"/.exec(meta)?.[1],
    lineNumbers: /(?:^|\s)lineNumbers(?:\s|$)/.test(meta),
  };
}

/** A fenced code block. */
async function Pre({ children }: ComponentPropsWithoutRef<'pre'>) {
  const { code, language, title, lineNumbers } = fencedCode(<pre>{children}</pre>);

  return (
    <div translate="no">
      <CodeBlock
        code={code}
        language={language}
        tokens={await highlight(code, language as Language)}
        title={title}
        lineNumbers={lineNumbers}
        copyable
        aria-label={title ? undefined : `Code example (${language})`}
      />
    </div>
  );
}

/** Fenced blocks as tabs of one CodeBlockTabs; each block's title is its tab label. A wrong group fails the build. */
async function CodeTabs({ label, children }: { label: string; children: ReactNode }) {
  const blocks = Children.toArray(children).filter(isValidElement).map(fencedCode);
  const problem =
    blocks.length < 2 || blocks.length > 4
      ? `has ${blocks.length} code blocks; it needs 2 to 4`
      : blocks.some((block) => !block.title)
        ? 'needs title="…" on every code block – it is the tab label'
        : undefined;
  if (problem) throw new Error(`<CodeTabs label="${label}"> ${problem}`);

  const items = await Promise.all(
    blocks.map(async (block, index) => ({
      id: `${index}-${block.title!.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      label: block.title!,
      code: block.code,
      language: block.language,
      tokens: await highlight(block.code, block.language as Language),
    })),
  );

  return (
    <div translate="no">
      <CodeBlockTabs aria-label={label} items={items} lineNumbers={blocks.some((block) => block.lineNumbers)} copyable />
    </div>
  );
}

export const baseComponents: MDXComponents = {
  ...proseComponents,
  pre: Pre,
  CodeTabs,
  Install,
};
