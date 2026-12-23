/**
 * “Show code” for one live example: a button that opens the example's code below it, with Copy. The code comes from
 * public/example-code/<page>.json (scripts/example-code.mjs), loaded on the first press and once per page, so a page
 * with twenty examples stays as light as one with none.
 * `children` stand in the same cell as the button: the text of a variant that has its example beside it.
 */
'use client';

import { useId, useState, type ReactNode } from 'react';
import { Code2 } from 'lucide-react';
import { Button, CodeBlock, type CodeTokens } from '@med-o/ui';
import styles from './show-code.module.css';

type Examples = Record<string, { code: string; tokens: CodeTokens }>;

const pages = new Map<string, Promise<Examples>>();

function load(page: string) {
  const known = pages.get(page);
  if (known) return known;
  const request = fetch(`/example-code/${page}.json`).then((response) => {
    if (!response.ok) throw new Error(`Example code of ${page}: ${response.status}`);
    return response.json() as Promise<Examples>;
  });
  pages.set(page, request);
  // A failed request is not kept, so the next press tries again.
  request.catch(() => pages.delete(page));
  return request;
}

/** `codeId`: "dialog/3". `name`: what the example shows, for the accessible name of the button. */
export function ShowCode({ codeId, name, className, children }: { codeId: string; name: string; className?: string; children?: ReactNode }) {
  const id = useId();
  const [example, setExample] = useState<Examples[string]>();
  const [state, setState] = useState<'closed' | 'loading' | 'open' | 'failed'>('closed');
  const isOpen = state === 'open';

  const toggle = async () => {
    if (isOpen) return setState('closed');
    if (example) return setState('open');
    setState('loading');
    try {
      const [page, number] = codeId.split('/');
      setExample((await load(page))[number]);
      setState('open');
    } catch {
      setState('failed');
    }
  };

  return (
    <>
      <div className={className}>
        {children}
        <div data-print="no" data-pagefind-ignore="all">
          <Button variant="text" size="sm" startIcon={<Code2 />} isPending={state === 'loading'} aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onPress={toggle}>
            {isOpen ? 'Hide code' : 'Show code'}
            <span className="medo-visually-hidden"> for {name}</span>
          </Button>
          <span role="status" className="medo-text-body-sm medo-text-secondary">
            {state === 'failed' && ' The code could not be loaded. Try again.'}
          </span>
        </div>
      </div>
      {isOpen && example && (
        <div id={id} className={styles.code} translate="no">
          <CodeBlock code={example.code} tokens={example.tokens} language="tsx" copyable aria-label={`Code for ${name}`} />
        </div>
      )}
    </>
  );
}
