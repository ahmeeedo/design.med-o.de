/**
 * Code block at /docs/components/code-block and its tabs, from content/docs/components/code-block/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 *
 * The examples of the MDX are server components here: they call highlight() from @med-o/ui/highlight at build time
 * and pass the result as `tokens` – the way an app uses the Code block, so Shiki never reaches the browser. The
 * Playground stage is a client component, so the page highlights its samples here as well and hands them to the stage
 * through CodeBlockSamples (playground.tsx), on the Guidelines tab only.
 */
import type { CSSProperties } from 'react';
import { CodeBlock, CodeBlockTabs, type CodeBlockProps } from '@med-o/ui/code-block';
import { highlight } from '@med-o/ui/highlight';
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { CodeBlockPlayground, CodeBlockSamples, type CodeSample, type SampleLanguage } from './playground';

type Language = Parameters<typeof highlight>[1];

/** The example frame centers its content: the block takes the full width of the frame. */
const FILL: CSSProperties = { flex: 'auto', minInlineSize: 0 };

/** A Code block with its syntax colors, highlighted on the server. */
async function Highlighted(props: CodeBlockProps) {
  return (
    <div style={FILL} translate="no">
      <CodeBlock {...props} tokens={await highlight(props.code, (props.language ?? 'text') as Language)} />
    </div>
  );
}

const PLAYGROUND: Record<SampleLanguage, CodeSample> = {
  tsx: {
    title: 'app/invoices/save-invoice.tsx',
    highlightLines: [5],
    code: `import { Button } from '@med-o/ui/button';

export function SaveInvoice({ onSave }: { onSave: () => void }) {
  // One primary action per area
  return <Button onPress={onSave}>Save invoice</Button>;
}`,
  },
  css: {
    title: 'styles/invoice-card.css',
    highlightLines: [2],
    code: `.invoice-card {
  padding: var(--medo-space-6);
  border-radius: var(--medo-radius-lg);
  background: var(--medo-color-surface-raised);
}`,
  },
  bash: { title: 'Terminal', code: 'npm install @med-o/ui @med-o/design-tokens' },
  json: {
    title: 'settings/invoices.json',
    highlightLines: [3],
    code: `{
  "currency": "EUR",
  "dueInDays": 14,
  "sendReminders": true
}`,
  },
  text: {
    title: '.env.example',
    highlightLines: [2],
    code: `BILLING_API_URL=https://api.example.com
BILLING_API_KEY=your-api-key`,
  },
};

/** The Playground samples with their syntax colors. */
async function playgroundSamples() {
  const entries = await Promise.all(
    Object.entries(PLAYGROUND).map(async ([language, sample]) => [language, { ...sample, tokens: await highlight(sample.code, language as Language) }] as const),
  );
  return Object.fromEntries(entries);
}

/** The typical case: a file name, line numbers, one marked line and the copy button. */
function CodeBlockAnatomy() {
  return (
    <Highlighted
      title="lib/format-total.ts"
      language="ts"
      lineNumbers
      highlightLines={[7]}
      code={`const euro = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
});

// Totals are stored in cents
export const formatTotal = (cents: number) => euro.format(cents / 100);`}
    />
  );
}

/** A file name in the header: the reader knows where the code goes. */
function CodeBlockTitled() {
  return (
    <Highlighted
      title="styles/invoice-list.css"
      language="css"
      code={`.invoice-list {
  display: grid;
  gap: var(--medo-layout-gap-items);
}`}
    />
  );
}

/** No title: a short command, named for screen readers, the copy button in the corner. */
function CodeBlockBare() {
  return <Highlighted aria-label="Install command" language="bash" code="npm install @med-o/ui @med-o/design-tokens" />;
}

const INSTALL = [
  { id: 'npm', label: 'npm', code: 'npm install @med-o/ui @med-o/design-tokens' },
  { id: 'pnpm', label: 'pnpm', code: 'pnpm add @med-o/ui @med-o/design-tokens' },
  { id: 'yarn', label: 'yarn', code: 'yarn add @med-o/ui @med-o/design-tokens' },
];

/** The same command for three package managers. */
async function CodeBlockInstallTabs() {
  const items = await Promise.all(INSTALL.map(async (item) => ({ ...item, language: 'bash', tokens: await highlight(item.code, 'bash') })));
  return (
    <div style={FILL} translate="no">
      <CodeBlockTabs aria-label="Package manager" items={items} />
    </div>
  );
}

/** Line numbers and one marked line – the line the text explains. */
function CodeBlockMarked() {
  return (
    <Highlighted
      title="config/reminders.json"
      language="json"
      lineNumbers
      highlightLines={[3]}
      code={`{
  "firstReminder": "P7D",
  "secondReminder": "P14D",
  "sendTo": "billing@example.com"
}`}
    />
  );
}

/** A line wider than the block scrolls; the code area is then reachable with Tab. */
function CodeBlockLongLine() {
  return (
    <Highlighted
      title="app/layout.tsx"
      language="tsx"
      code={`import '@med-o/design-tokens/css/tokens.css'; // the variables, Light and Dark: once, at the root of the app, before every other style`}
    />
  );
}

/** Do: complete, with its import, so it works when copied. */
function CodeBlockComplete() {
  return (
    <Highlighted
      title="app/invoices/status.tsx"
      language="tsx"
      code={`import { Badge } from '@med-o/ui/badge';

export const Paid = () => <Badge tone="success">Paid</Badge>;`}
    />
  );
}

/** Don't: a fragment without its import. */
function CodeBlockFragment() {
  return <Highlighted aria-label="Badge without its import" language="tsx" code={`<Badge tone="success">Paid</Badge>`} />;
}

const route = componentRoute(
  'code-block',
  {
    CodeBlockAnatomy,
    CodeBlockTitled,
    CodeBlockBare,
    CodeBlockInstallTabs,
    CodeBlockMarked,
    CodeBlockLongLine,
    CodeBlockComplete,
    CodeBlockFragment,
  },
  { playground: { select: ChoiceSelect, stage: CodeBlockPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;

export default async function Page(props: Parameters<typeof route.Page>[0]) {
  const { tab } = await props.params;
  return (
    <CodeBlockSamples samples={tab?.length ? {} : await playgroundSamples()}>
      <route.Page {...props} />
    </CodeBlockSamples>
  );
}
