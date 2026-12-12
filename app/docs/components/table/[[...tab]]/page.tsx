/**
 * Table at /docs/components/table and its tabs, from content/docs/components/table/. One route per component page, so
 * a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { TableAnatomy, TableContent, TableEmpty, TableInvoices, TableLoading, TablePlans, TableUnits } from './examples';
import { TablePlayground } from './playground';

const route = componentRoute(
  'table',
  { TableAnatomy, TableInvoices, TableLoading, TableEmpty, TablePlans, TableUnits, TableContent },
  { playground: { stage: TablePlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
