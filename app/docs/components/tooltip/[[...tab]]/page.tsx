/**
 * Tooltip at /docs/components/tooltip and its tabs, from content/docs/components/tooltip/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { TooltipAnatomy, TooltipButton, TooltipIcon, TooltipPlaced, TooltipSpecimen, TooltipTag } from './examples';
import { TooltipPlayground } from './playground';

const route = componentRoute('tooltip', { TooltipAnatomy, TooltipButton, TooltipIcon, TooltipPlaced, TooltipSpecimen, TooltipTag },
  { playground: { stage: TooltipPlayground, controls: ['placement'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
