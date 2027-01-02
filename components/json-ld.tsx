/**
 * What a page is about, for search engines (schema.org as JSON-LD): the site and the software on Home, the article and
 * its place in the site on docs pages. A browser does not run it. Renders on the server only.
 */
import type { DocPage } from './docs-content';
import { getUpdated } from './page-dates';
import { NPM_URL, REPO_URL } from './site-data';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './site-metadata';

const url = (path: string) => new URL(path, SITE_URL).href;

const SITE_ID = url('/#site');
const SOFTWARE_ID = url('/#software');

export function JsonLd({ graph }: { graph: object[] }) {
  // “<” is written as its code, so no text can end the script.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const homeGraph = (version: string): object[] => [
  { '@type': 'WebSite', '@id': SITE_ID, name: SITE_NAME, alternateName: 'med.o', url: url('/'), description: SITE_DESCRIPTION, inLanguage: 'en-US' },
  {
    '@type': 'SoftwareSourceCode',
    '@id': SOFTWARE_ID,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: url('/'),
    codeRepository: REPO_URL,
    sameAs: [REPO_URL, NPM_URL],
    programmingLanguage: 'TypeScript',
    runtimePlatform: 'React',
    version,
    license: 'https://opensource.org/license/mit',
  },
];

/** The article, and the way to it: the area, the page and, on a tab, the tab. Overview has no page of its own. */
export function docGraph(doc: DocPage, headline: string): object[] {
  const area = doc.area === 'overview' ? [] : [{ name: doc.areaLabel, path: `/docs/${doc.area}` }];
  const page = doc.slug === 'index' ? [] : [{ name: doc.title, path: doc.pageHref }];
  const tab = doc.tab && doc.href !== doc.pageHref ? [{ name: doc.tab.label, path: doc.href }] : [];
  const trail = [{ name: 'Home', path: '/' }, ...area, ...page, ...tab];
  return [
    {
      '@type': 'TechArticle',
      headline,
      description: doc.excerpt,
      url: url(doc.href),
      dateModified: getUpdated(doc.file.path).toISOString(),
      inLanguage: 'en-US',
      isPartOf: { '@id': SITE_ID },
      about: { '@id': SOFTWARE_ID },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(({ name, path }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: url(path) })),
    },
  ];
}
