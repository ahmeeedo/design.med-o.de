/**
 * Links to other components: cards under "Related", and names in the rules of the manifest.
 *
 * RelatedComponent is a card for one component under "Related" (Figma Pattern · Form 127:4083): the title and line the page gives, the
 * component's status Badge from the package manifest, and a link to its docs page here or, while there is none, to
 * Storybook. The component is named as in the manifest ("Text Field"), so a typo or a removed component fails the
 * build (getComponent throws). Server component: the manifest and the docs list are read at build time.
 */
import { Badge, Card, Link } from '@med-o/ui';
import type { ReactNode } from 'react';
import { getDocs } from './docs-content';
import { getComponent, storybookUrl } from './manifest';
import { RichText } from './rich-text';
import { STATUS } from './status';

export interface RelatedComponentProps {
  /** The name in the manifest, e.g. "Text Field". */
  component: string;
  /** The card title; defaults to the manifest name. */
  title?: string;
  /** One line on what the component does here. */
  subtitle: string;
}

export async function RelatedComponent({ component, title, subtitle }: RelatedComponentProps) {
  const entry = await getComponent(component);
  const page = (await getDocs()).find((doc) => doc.type === 'component' && doc.component === component);
  const { label, tone } = STATUS[entry.status];

  return (
    <Card title={title ?? entry.name} subtitle={subtitle} href={page?.pageHref ?? storybookUrl(entry.storybookId)} density="compact">
      <Badge tone={tone} size="sm">
        {label}
      </Badge>
    </Card>
  );
}

/** Names in the rules that are a part of a page with another title. */
const PARTS: Record<string, string> = { 'Button Group': 'button', 'Toggle Button Group': 'toggle-button', Skeleton: 'progress', Spinner: 'progress', Image: 'image-and-media', 'Bar List': 'statistics', Meter: 'statistics', 'List Row': 'list-view' };

let names: Promise<Map<string, string>> | undefined;
/** Every name a rule may use, with the page it leads to. */
const componentLinks = () =>
  (names ??= getDocs().then((docs) => {
    const pages = docs.filter((doc) => doc.type === 'component' && doc.href === doc.pageHref);
    const href = (slug: string) => {
      const page = pages.find((doc) => doc.slug === slug);
      if (!page) throw new Error(`related-component.tsx: no component page "${slug}"`);
      return page.pageHref;
    };
    const own = { 'Button Group': '#button-group' } as Record<string, string>;
    return new Map([...pages.map((doc): [string, string] => [doc.title, doc.pageHref]), ...Object.entries(PARTS).map(([name, slug]): [string, string] => [name, href(slug) + (own[name] ?? '')])]);
  }));

/**
 * A rule of the manifest with the components it names as links: “A question: use an Alert Dialog.” The names have
 * capitals (Card, Tabs), so the first word of a sentence is never one, except a name of two words. A name leads to its page
 * once per text, and not to the page it stands on (`self`, the title of that page).
 */
export async function LinkedText({ text, self }: { text: string; self?: string }) {
  const links = await componentLinks();
  const byLength = [...links.keys()].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(?<![\\w\`“-])(${byLength.join('|')})(?:s|es)?(?![\\w\`”-])`, 'g');
  const parts: ReactNode[] = [];
  const own = self ? links.get(self) : undefined;
  const seen = new Set<string>();
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const [word, name] = match;
    const href = links.get(name)!;
    const starts = /(?:^|[.!?:] )$/.test(text.slice(0, match.index));
    if ((starts && !name.includes(' ')) || href.split('#')[0] === own || seen.has(href)) continue;
    seen.add(href);
    parts.push(<RichText key={end} text={text.slice(end, match.index)} />, <Link key={`${end}-link`} href={href}>{word}</Link>);
    end = match.index + word.length;
  }
  return (
    <>
      {parts}
      <RichText text={text.slice(end)} />
    </>
  );
}
