/**
 * Table at /docs/components/table and its tabs, from content/docs/components/table/. One route per component page, so
 * a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { TableAnatomy, TableContent, TableEmpty, TableError, TableInvoices, TableLoading, TablePlans, TableRowAction, TableSpec, TableState, TableUnits } from './examples';
import { TablePlayground } from './playground';

const route = componentRoute('table', { TableAnatomy, TableContent, TableEmpty, TableError, TableInvoices, TableLoading, TablePlans, TableRowAction, TableSpec, TableState, TableUnits },
  { playground: { stage: TablePlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
