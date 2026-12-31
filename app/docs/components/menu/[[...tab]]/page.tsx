/**
 * Menu at /docs/components/menu and its tabs, from content/docs/components/menu/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  MenuActions,
  MenuAnatomy,
  MenuDanger,
  MenuDisabledItem,
  MenuGroups,
  MenuNouns,
  MenuPlayground,
  MenuChoice,
  MenuShortcuts,
  MenuSizeSpec,
  MenuStateItem,
  MenuSubmenu,
  MenuVerbs,
} from './playground';

const route = componentRoute(
  'menu',
  { MenuAnatomy, MenuSizeSpec, MenuVerbs, MenuNouns, MenuActions, MenuGroups, MenuChoice, MenuShortcuts, MenuSubmenu, MenuDisabledItem, MenuDanger, MenuStateItem },
  { playground: { stage: MenuPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
