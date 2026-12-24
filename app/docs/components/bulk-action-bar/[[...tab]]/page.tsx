/**
 * Bulk Action Bar at /docs/components/bulk-action-bar and its tabs, from content/docs/components/bulk-action-bar/.
 * One route per component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { BulkActionBarPlayground, BulkBarAnatomy, BulkBarDanger, BulkBarFloating, BulkBarFullWidth, BulkBarOverflow, BulkBarSpec } from './playground';

const route = componentRoute('bulk-action-bar', { BulkBarAnatomy, BulkBarDanger, BulkBarFloating, BulkBarFullWidth, BulkBarOverflow, BulkBarSpec },
  { playground: { stage: BulkActionBarPlayground, controls: ['variant', 'actions'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
