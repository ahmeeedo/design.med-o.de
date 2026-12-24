/**
 * Listbox at /docs/components/listbox and its tabs, from content/docs/components/listbox/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ListBoxAccess, ListBoxFileTypes, ListBoxFolders, ListBoxFormats, ListBoxNotice, ListBoxOption, ListBoxRegions, ListBoxRoles, ListBoxSpec, ListBoxStatus } from './examples';
import { ListBoxPlayground } from './playground';

const route = componentRoute(
  'listbox',
  { ListBoxFolders, ListBoxRoles, ListBoxStatus, ListBoxFileTypes, ListBoxAccess, ListBoxRegions, ListBoxFormats, ListBoxNotice, ListBoxSpec, ListBoxOption },
  { playground: { stage: ListBoxPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
