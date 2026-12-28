/**
 * Popover at /docs/components/popover and its tabs, from content/docs/components/popover/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { PopoverAnatomy, PopoverDetails, PopoverFilter, PopoverForm, PopoverLinks, PopoverToggletip, ToggletipSpecimen } from './examples';
import { PopoverPlayground } from './playground';

const route = componentRoute('popover', { PopoverAnatomy, PopoverDetails, PopoverFilter, PopoverForm, PopoverLinks, PopoverToggletip, ToggletipSpecimen },
  { playground: { select: ChoiceSelect, stage: PopoverPlayground, controls: ['size', 'placement', 'primaryAction', 'overlay'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
