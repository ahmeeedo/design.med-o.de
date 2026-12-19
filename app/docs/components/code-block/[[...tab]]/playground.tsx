/**
 * The Code block on its docs page: the Playground stage. The Playground passes the control values by name
 * (`language`, `lineNumbers`, `copyable`). The samples arrive already highlighted: the route calls highlight() on the
 * server and hands code and tokens to CodeBlockSamples, so the stage shows syntax colors without Shiki in the browser.
 */
'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { CodeBlock, type CodeTokens } from '@med-o/ui/code-block';

export type SampleLanguage = 'tsx' | 'css' | 'bash' | 'json' | 'text';

/** One Playground sample: the code, its file name, the line the text would talk about and its syntax colors. */
export interface CodeSample {
  code: string;
  title: string;
  highlightLines?: number[];
  tokens?: CodeTokens;
}

const Samples = createContext<Partial<Record<SampleLanguage, CodeSample>>>({});

/** Holds the highlighted samples for the stage; the route renders it around the page. */
export function CodeBlockSamples({ samples, children }: { samples: Partial<Record<SampleLanguage, CodeSample>>; children: ReactNode }) {
  return <Samples.Provider value={samples}>{children}</Samples.Provider>;
}

/** One file per language from the invoices of an app, with line numbers, a marked line and the copy button. */
export function CodeBlockPlayground({ language = 'tsx', lineNumbers, copyable }: { language?: SampleLanguage; lineNumbers?: boolean; copyable?: boolean }) {
  const sample = useContext(Samples)[language];
  if (!sample) return null;
  return (
    <div style={{ flex: 'auto', minInlineSize: 0 }}>
      <CodeBlock
        code={sample.code}
        language={language}
        tokens={sample.tokens}
        title={sample.title}
        highlightLines={sample.highlightLines}
        lineNumbers={lineNumbers}
        copyable={copyable}
      />
    </div>
  );
}
