/**
 * List View at /docs/components/list-view and its tabs, from content/docs/components/list-view/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  ListViewAnatomy,
  ListViewEmpty,
  ListViewFiles,
  ListViewIconTiles,
  ListViewInbox,
  ListViewInvitations,
  ListViewInvoices,
  ListViewLoading,
  ListViewRows,
  ListViewSettings,
  ListViewSwipe,
  ListViewSwitches,
  ListViewTileSizes,
  ListViewWording,
} from './examples';
import { ListViewPlayground } from './playground';

const route = componentRoute(
  'list-view',
  {
    ListViewAnatomy,
    ListViewRows,
    ListViewTileSizes,
    ListViewWording,
    ListViewInbox,
    ListViewSettings,
    ListViewInvoices,
    ListViewSwitches,
    ListViewInvitations,
    ListViewFiles,
    ListViewLoading,
    ListViewEmpty,
    ListViewSwipe,
    ListViewIconTiles,
  },
  { playground: { stage: ListViewPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
