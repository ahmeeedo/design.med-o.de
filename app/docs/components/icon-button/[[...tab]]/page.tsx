/**
 * Icon Button at /docs/components/icon-button and its tabs, from content/docs/components/icon-button/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { IconAction, IconButtonAnatomy, IconButtonGapSpec, IconButtonSizeSpec, MediaBar, MediaPhoto } from './examples';
import { IconButtonPlayground } from './playground';

const route = componentRoute(
  'icon-button',
  { IconAction, IconButtonAnatomy, IconButtonSizeSpec, IconButtonGapSpec, MediaPhoto, MediaBar },
  { playground: { stage: IconButtonPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
