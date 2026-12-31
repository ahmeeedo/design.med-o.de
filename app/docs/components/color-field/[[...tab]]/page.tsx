/**
 * Color Field at /docs/components/color-field and its tabs, from content/docs/components/color-field/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx. The Playground has a
 * stage that brings the label and a color to start with.
 */
import { ColorField } from '@med-o/ui/color-field';
import { componentRoute } from '../../../../../components/component-route';
import { ColorSizes, ColorWidth, ColorWithSwatches } from './examples';
import { ColorFieldPlayground } from './playground';

const route = componentRoute('color-field', { ColorField, ColorSizes, ColorWidth, ColorWithSwatches },
  { playground: { stage: ColorFieldPlayground, controls: ['size', 'overlay', 'allowsTransparency', 'isDisabled', 'isReadOnly', 'isInvalid'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
