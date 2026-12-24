/**
 * Drawer at /docs/components/drawer and its tabs, from content/docs/components/drawer/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { DrawerAccount, DrawerDetails, DrawerFilter, DrawerNavigation, DrawerSpecimen, DrawerUnsaved } from './examples';
import { DrawerPlayground } from './playground';

const route = componentRoute('drawer', { DrawerAccount, DrawerDetails, DrawerFilter, DrawerNavigation, DrawerSpecimen, DrawerUnsaved },
  { playground: { stage: DrawerPlayground, controls: ['side', 'size', 'footer', 'isDirty'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
