/**
 * Menu at /docs/components/menu and its tabs, from content/docs/components/menu/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { MenuActions, MenuDanger, MenuGroups, MenuPlayground } from './playground';

const route = componentRoute('menu', { MenuActions, MenuGroups, MenuDanger }, { playground: { stage: MenuPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
