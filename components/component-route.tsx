/**
 * One route per component page: app/docs/components/<page>/[[...tab]]/page.tsx. Next ships the client code of a
 * route's whole module graph on every page of that route, and a component page's Playground and examples are client
 * code – with one route for all of them, every component page would load every component (measured: 12 more
 * components in the shared map took the Button page from 269 to 342 kB). Here each page imports only its own.
 *
 * A route file names the page and passes the library components its MDX and Playground use, imported from their
 * subpath (`@med-o/ui/<module>`, the manifest's `import.path`):
 *
 *   import { Button } from '@med-o/ui/button';
 *   import { componentRoute } from '../../../../../components/component-route';
 *
 *   const route = componentRoute('button', { Button });
 *   export const dynamicParams = false;
 *   export const generateStaticParams = route.generateStaticParams;
 *   export const generateMetadata = route.generateMetadata;
 *   export default route.Page;
 *
 * The Playground fails the build when the route does not pass the manifest's export; MDX fails on a component it
 * does not know. scripts/check-component-routes.mjs fails when a content folder has no route or a route no content.
 */
import type { Metadata } from 'next';
import { DocsPage } from './docs-page';
import { docForParams, docsMetadata, docsStaticParams } from './docs-route';
import { componentsComponentsFor, type RouteComponents } from './mdx/components';

const AREA = 'components';

interface Props {
  params: Promise<{ tab?: string[] }>;
}

export function componentRoute(page: string, components: RouteComponents) {
  return {
    async generateStaticParams() {
      const params = (await docsStaticParams(AREA, { tabs: true })).filter((p) => p.page === page);
      if (!params.length) throw new Error(`app/docs/components/${page}: no content in content/docs/components/${page}/`);
      return params.map((p) => ({ tab: 'tab' in p ? p.tab : undefined }));
    },
    async generateMetadata({ params }: Props): Promise<Metadata> {
      return docsMetadata(AREA, { page, ...(await params) });
    },
    async Page({ params }: Props) {
      const doc = await docForParams(AREA, { page, ...(await params) });
      return <DocsPage doc={doc} components={await componentsComponentsFor(doc, components)} />;
    },
  };
}
