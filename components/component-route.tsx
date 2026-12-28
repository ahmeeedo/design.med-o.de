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
 * A component that is complete with a label (Button, Badge) needs nothing more: the Playground renders the manifest's
 * export. A composition (a Menu with trigger and items, a Table with rows) gets its own files next to page.tsx, both
 * 'use client':
 *
 *   playground.tsx   export function MenuPlayground(values) – renders the composition from the control values.
 *   examples.tsx     examples for the MDX that need state, handlers or render functions.
 *
 *   const route = componentRoute('menu', { Menu, MenuItem, MenuExample }, { playground: { stage: MenuPlayground } });
 *
 * `playground.controls` names the manifest controls to show, in order; without it the Playground shows every choice
 * and on/off control (components/mdx/components.tsx). `playground.when` shows a control only while it has an effect,
 * in the form of the story's argTypes `if`, which the manifest does not carry (Badge, Link):
 *
 *   { playground: { stage: BadgePlayground, when: { icon: { arg: 'dot', truthy: false } } } }
 *
 * `playground.select` is the Select of the Playground (components/playground-select.tsx), only on a page whose main choice
 * has too many options for a row of segments; the build says when it is missing or not needed.
 *
 * The Playground fails the build when the route passes neither the manifest's export nor a stage; MDX fails on a
 * component it does not know. scripts/check-component-routes.mjs fails when a content folder has no route or a route no content.
 */
import type { Metadata } from 'next';
import { DocsPage } from './docs-page';
import { docForParams, docsMetadata, docsStaticParams } from './docs-route';
import { componentsComponentsFor, type PlaygroundOptions, type RouteComponents } from './mdx/components';

const AREA = 'components';

interface Props {
  params: Promise<{ tab?: string[] }>;
}

export function componentRoute(page: string, components: RouteComponents, options: { playground?: PlaygroundOptions } = {}) {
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
      return <DocsPage doc={doc} components={await componentsComponentsFor(doc, components, options.playground)} />;
    },
  };
}
