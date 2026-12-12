/**
 * Drawer at /docs/components/drawer and its tabs, from content/docs/components/drawer/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { DrawerAccount, DrawerDetails, DrawerFilter, DrawerNavigation, DrawerUnsaved } from './examples';
import { DrawerPlayground } from './playground';

const route = componentRoute(
  'drawer',
  { DrawerAccount, DrawerFilter, DrawerDetails, DrawerNavigation, DrawerUnsaved },
  { playground: { stage: DrawerPlayground, controls: ['side', 'size', 'footer', 'isDirty'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
