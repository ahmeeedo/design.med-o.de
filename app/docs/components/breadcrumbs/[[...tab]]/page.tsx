/**
 * Breadcrumbs at /docs/components/breadcrumbs and its tabs, from content/docs/components/breadcrumbs/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { BreadcrumbsExample, BreadcrumbsHeader, BreadcrumbsPlayground } from './playground';

const route = componentRoute(
  'breadcrumbs',
  { BreadcrumbsExample, BreadcrumbsHeader },
  { playground: { stage: BreadcrumbsPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
