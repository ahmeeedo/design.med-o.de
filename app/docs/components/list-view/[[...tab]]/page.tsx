/**
 * List View at /docs/components/list-view and its tabs, from content/docs/components/list-view/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ListViewAnatomy, ListViewEmpty, ListViewError, ListViewFiles, ListViewIconTiles, ListViewInbox, ListViewInvitations, ListViewInvoices, ListViewLoading, ListViewRows, ListViewSettings, ListViewSpec, ListViewState, ListViewSwipe, ListViewSwitches, ListViewTileSizes, ListViewWording, ListViewLineItems } from './examples';
import { ListViewPlayground } from './playground';

const route = componentRoute('list-view', { ListViewLineItems, ListViewAnatomy, ListViewEmpty, ListViewError, ListViewFiles, ListViewIconTiles, ListViewInbox, ListViewInvitations, ListViewInvoices, ListViewLoading, ListViewRows, ListViewSettings, ListViewSpec, ListViewState, ListViewSwipe, ListViewSwitches, ListViewTileSizes, ListViewWording },
  { playground: { stage: ListViewPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
