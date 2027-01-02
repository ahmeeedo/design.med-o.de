/**
 * The render of a docs entry, a flat page or one tab, used by every docs area route (Figma 106:3625, mobile
 * 121:2152): the hero, the tab list on tabbed pages, the MDX body and the Feedback section in one column, and "On this
 * page" next to it from 1440 px or as a disclosure under the hero below (see docs.module.css). The content schema
 * check runs here, after the MDX is compiled and its headings are known, so a page that misses a required section
 * stops the build. Data blocks (DATA_BLOCKS) are MDX components that render their own sections from package data,
 * such as the Changelog's versions; their sections join the outline and the schema check like "##" headings.
 * A tab is titled "<Page>, <Tab>" in the search index (Pagefind takes the h1 otherwise) and in the document title, where
 * the first tab stands for the whole page (pageTitle).
 * The MDX map comes from the route (components/mdx/), so a page carries only the client components of its area.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import type { MDXComponents } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';
import { evaluate } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';
import { Stack } from '@med-o/ui';
import styles from '../app/docs/docs.module.css';
import { componentGroups } from './area-overview';
import { RECENT, getVersions, isBreaking } from './changelog';
import { checkSections } from './content-schema';
import { INDEX, mdxOf, type DocPage } from './docs-content';
import { remarkExampleCode } from './example-frames';
import { DocsHero, type DocsHeroProps } from './docs-hero';
import { DocsOutline } from './docs-outline';
import { DocsTabs } from './docs-tabs';
import { FEEDBACK_ID, FeedbackSection } from './feedback-section';
import { JsonLd, docGraph } from './json-ld';
import { getComponent, type ManifestComponent } from './manifest';
import { getUpdated } from './page-dates';
import { PageNav } from './page-nav';
import { rehypeCodeMeta } from './rehype-code-meta';
import { rehypeSections } from './rehype-sections';
import { RELATED_ID, RelatedPages } from './related-pages';
import { NPM_URL, REPO_URL, storybookDocsUrl } from './site-data';
import { pageMetadata } from './site-metadata';

/** "Introduction" for a flat page, "Button, Styling" for a tab, the first one included. */
export const docTitle = (doc: DocPage) => (doc.tab ? `${doc.title}, ${doc.tab.label}` : doc.title);

/**
 * The title in a browser tab and in search results. The first tab is the page itself: a component says what it is, because
 * people search for “React button component” and not for “Guidelines”.
 */
export const pageTitle = (doc: DocPage) => {
  if (doc.slug === INDEX) return doc.area === 'components' ? 'React components' : doc.title;
  if (doc.href !== doc.pageHref) return docTitle(doc);
  return doc.type === 'component' ? `${doc.title}, React component` : doc.title;
};

/**
 * Title (the layout's template adds the site name), description, canonical URL and share tags of one entry, and the
 * address of the page as plain text (scripts/markdown.mjs), which has one file for all tabs of a page.
 */
export const docMetadata = (doc: DocPage): Metadata => {
  const metadata = pageMetadata({ title: pageTitle(doc), description: doc.excerpt, path: doc.href, pictureOf: doc.pageHref });
  return { ...metadata, alternates: { ...metadata.alternates, types: { 'text/markdown': `${doc.pageHref}.md` } } };
};

/** The source file of a component on GitHub, from the exports of the installed package (`@med-o/source`). */
async function sourceUrl(component: ManifestComponent): Promise<string> {
  const { exports } = JSON.parse(await readFile(path.join(process.cwd(), 'node_modules/@med-o/ui/package.json'), 'utf8')) as {
    exports: Record<string, { '@med-o/source'?: string }>;
  };
  const source = exports[component.import.path.replace('@med-o/ui', '.')]?.['@med-o/source'];
  if (!source) throw new Error(`${component.name}: ${component.import.path} names no source file in the exports of @med-o/ui`);
  return `${REPO_URL}/blob/main/packages/ui/${source.replace(/^\.\//, '')}`;
}

/** The hero's links out: where a component lives; the one link of an overview page; Figma for the pages that have it. */
async function heroLinks(doc: DocPage): Promise<DocsHeroProps['links']> {
  if (doc.type === 'component' && doc.component && doc.storybookId) {
    const component = await getComponent(doc.component);
    return [
      ...(component.figma ? [{ label: 'Figma', href: component.figma }] : []),
      { label: 'Storybook', href: storybookDocsUrl(doc.storybookId) },
      { label: 'Source', href: await sourceUrl(component) },
      { label: 'npm', href: NPM_URL },
    ];
  }
  if (doc.link) return [doc.link];
  return doc.figma ? [{ label: 'Figma', href: doc.figma }] : [];
}

/** MDX components that render sections from data, with the outline of those sections. */
const DATA_BLOCKS: Record<string, () => Promise<{ id: string; label: string }[]>> = {
  ReleaseList: async () => (await getVersions()).slice(0, RECENT).map((v) => ({ id: v.id, label: v.version })),
  OlderReleases: async () => (await getVersions()).slice(RECENT).map((v) => ({ id: v.id, label: v.version })),
  MigrationSteps: async () => (await getVersions()).filter(isBreaking).map((v) => ({ id: v.id, label: v.version })),
  ComponentOverview: componentGroups,
};

/** "On this page" lists 3 sections or more; with fewer it is left out, as the component's guidelines say. */
const MIN_SECTIONS = 3;

/** `components`: the MDX map of the page's area route, plus blocks only this page uses (the Changelog's release list). */
export async function DocsPage({ doc, components }: { doc: DocPage; components: MDXComponents }) {
  const headings: string[] = [];
  const outline: { id: string; label: string }[] = [];
  const usedBlocks: string[] = [];
  // Live examples stand on the Guidelines tab of a component and on a pattern; scripts/example-code.mjs has written their code.
  const examplePage = doc.type === 'component' && doc.tab?.slug === 'guidelines' ? doc.slug : doc.type === 'task' || doc.type === 'screen' ? `pattern-${doc.slug}` : undefined;
  const { default: Content } = await evaluate(mdxOf(doc), {
    ...runtime,
    remarkPlugins: [remarkGfm, ...(examplePage ? [[remarkExampleCode, { page: examplePage }] as [typeof remarkExampleCode, { page: string }]] : [])],
    rehypePlugins: [rehypeCodeMeta, [rehypeSections, { headings, outline, blocks: Object.keys(DATA_BLOCKS), usedBlocks }]],
  });
  // A data block's sections follow the "##" sections; pages put their blocks after the text.
  for (const name of usedBlocks) {
    const sections = await DATA_BLOCKS[name]();
    outline.push(...sections);
    headings.push(...sections.map((section) => section.label));
  }
  checkSections(doc.file.path, doc.type, doc.tab?.slug, headings);

  // Related pages from the front matter, on the page itself and not on each of its tabs.
  const related = doc.href === doc.pageHref ? doc.related : [];
  if (related.length > 0 && headings.includes('Related')) throw new Error(`${doc.file.path}: “Related” stands in the front matter and in the text, keep one`);

  const sections = [...outline, ...(related.length > 0 ? [{ id: RELATED_ID, label: 'Related' }] : []), { id: FEEDBACK_ID, label: 'Give feedback' }];
  const onThisPage = sections.length >= MIN_SECTIONS;
  const hero = (
    <DocsHero
      category={doc.areaLabel}
      title={doc.title}
      excerpt={doc.excerpt}
      status={doc.type === 'component' ? doc.status : undefined}
      updated={getUpdated(doc.file.path)}
      links={await heroLinks(doc)}
    />
  );

  return (
    <div className={styles.article}>
      <JsonLd graph={docGraph(doc, pageTitle(doc))} />
      {/* Only the hero and the body are indexed for search; the area comes from the hero's category line. */}
      <div className={styles.column} data-pagefind-body data-pagefind-meta={doc.tab ? `title:${docTitle(doc)}` : undefined}>
        <DocsTabs tabs={doc.tabs} current={doc.href} header={hero}>
          <Stack gap="group" className={styles.sections}>
            {/* For the search only: what the whole page is about. A result for its name leads to its start, whichever tab matched. */}
            <p hidden data-pagefind-meta="summary" data-pagefind-ignore="index">
              {doc.summary}
            </p>
            {/* For the search only: other names of the page, weighted like a title. Every tab knows them, its first tab is found by them. */}
            {doc.keywords.length > 0 && (
              <p hidden data-pagefind-meta="keywords" data-pagefind-weight="8" data-pagefind-ignore={doc.href === doc.pageHref ? undefined : 'index'}>
                {doc.keywords.join(', ')}
              </p>
            )}
            {onThisPage && (
              <div className={styles.disclosure} data-pagefind-ignore="all">
                <DocsOutline items={sections} variant="disclosure" />
              </div>
            )}
            <Content components={components} />
            {related.length > 0 && <RelatedPages hrefs={related} from={doc.file.path} />}
            <FeedbackSection title={docTitle(doc)} route={doc.href} text={doc.feedback} />
            <PageNav doc={doc} />
          </Stack>
        </DocsTabs>
      </div>
      {onThisPage && (
        <div className={styles.rail}>
          <DocsOutline items={sections} variant="rail" />
        </div>
      )}
    </div>
  );
}
