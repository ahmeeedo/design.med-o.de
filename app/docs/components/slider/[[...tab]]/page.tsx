/**
 * Slider at /docs/components/slider and its tabs, from content/docs/components/slider/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { Slider } from '@med-o/ui/slider';
import { componentRoute } from '../../../../../components/component-route';
import { SliderFieldRange, SliderFieldSingle, SliderPanel } from './examples';
import { SliderPlayground } from './playground';

const route = componentRoute(
  'slider',
  { Slider, SliderPanel, SliderFieldSingle, SliderFieldRange },
  { playground: { stage: SliderPlayground, controls: ['showValue', 'showTicks', 'showMinMax', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
