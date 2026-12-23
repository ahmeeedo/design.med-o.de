/**
 * The overview of a docs area at /docs/<area>, from content/docs/<area>/index.mdx: app/docs/<area>/page.tsx. One
 * route file per area, two lines:
 *
 *   const route = areaRoute('components');
 *   export const generateMetadata = route.generateMetadata;
 *   export default route.Page;
 *
 * The page is an overview page like the others; its MDX lists the pages of the area with the blocks of
 * area-overview.tsx.
 */
import type { Metadata } from 'next';
import { AreaPages, ComponentOverview } from './area-overview';
import { getAreaIndex, type DocPage } from './docs-content';
import { DocsPage, docMetadata } from './docs-page';
import { contentComponents } from './mdx/content';

export function areaRoute(area: DocPage['area']) {
  const index = async () => {
    const doc = await getAreaIndex(area);
    if (!doc) throw new Error(`content/docs/${area}/index.mdx is missing`);
    return doc;
  };
  return {
    generateMetadata: async (): Promise<Metadata> => docMetadata(await index()),
    Page: async () => <DocsPage doc={await index()} components={{ ...contentComponents, AreaPages, ComponentOverview }} />,
  };
}
