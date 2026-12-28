/**
 * Container at /docs/components/container and its tabs, from content/docs/components/container/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import {
  ContainerAlignment,
  ContainerFull,
  ContainerPage,
  ContainerPlayground,
  ContainerProse,
  ContainerSidebar,
  ContainerSizes,
  ContainerSpec,
} from './playground';

const route = componentRoute(
  'container',
  { ContainerSpec, ContainerSizes, ContainerAlignment, ContainerPage, ContainerProse, ContainerFull, ContainerSidebar },
  { playground: { select: ChoiceSelect, stage: ContainerPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
