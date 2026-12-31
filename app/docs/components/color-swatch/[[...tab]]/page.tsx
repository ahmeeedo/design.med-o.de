/**
 * Color Swatch at /docs/components/color-swatch and its tabs, from content/docs/components/color-swatch/. One route
 * per component page, so a page ships only its own components: components/component-route.tsx. The Playground has a
 * stage that brings the color, its name and its value.
 */
import { ColorSwatch } from '@med-o/ui/color-swatch';
import { componentRoute } from '../../../../../components/component-route';
import { SwatchPair, SwatchPicker, SwatchSizes, SwatchSpecial, SwatchSteps } from './examples';
import { ColorSwatchPlayground } from './playground';

const route = componentRoute('color-swatch', { ColorSwatch, SwatchPair, SwatchPicker, SwatchSizes, SwatchSpecial, SwatchSteps }, { playground: { stage: ColorSwatchPlayground, controls: ['size', 'shape', 'layout', 'allowsCopying'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
