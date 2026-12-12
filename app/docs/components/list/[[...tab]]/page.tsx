/**
 * List at /docs/components/list and its tabs, from content/docs/components/list/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx. List and ListItem are in the shared MDX map;
 * the route adds the Description list of the same module.
 */
import { DescriptionItem, DescriptionList } from '@med-o/ui/list';
import { componentRoute } from '../../../../../components/component-route';
import { ListPlayground } from './playground';

const route = componentRoute('list', { DescriptionList, DescriptionItem }, { playground: { stage: ListPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
