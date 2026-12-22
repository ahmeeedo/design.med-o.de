/**
 * The install command in the three package managers: every page that installs something shows the same block, so the
 * tabs and their order are written once. Used on Home and, as <Install>, in the content (components/mdx/base.tsx).
 *   <Install packages="@med-o/ui @med-o/design-tokens" />
 *   Two commands, so a long list stays readable: <Install packages={['@med-o/ui …', '@fontsource/dm-sans …']} />
 * Highlighted at build time; no highlighting code reaches the browser. Server component.
 */
import { CodeBlockTabs } from '@med-o/ui';
import { highlight } from '@med-o/ui/highlight';

const MANAGERS = [
  { id: 'npm', command: 'npm install' },
  { id: 'pnpm', command: 'pnpm add' },
  { id: 'yarn', command: 'yarn add' },
];

export async function Install({ packages }: { packages: string | string[] }) {
  const items = await Promise.all(
    MANAGERS.map(async ({ id, command }) => {
      const code = [packages].flat().map((list) => `${command} ${list}`).join('\n');
      return { id, label: id, code, language: 'bash', tokens: await highlight(code, 'bash') };
    }),
  );
  return (
    <div translate="no">
      <CodeBlockTabs aria-label="Package manager" items={items} copyable />
    </div>
  );
}
