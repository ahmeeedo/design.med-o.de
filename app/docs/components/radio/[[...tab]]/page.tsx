/**
 * Radio at /docs/components/radio and its tabs, from content/docs/components/radio/. One route per component page, so
 * a page ships only its own components: components/component-route.tsx.
 */
import { Radio, RadioGroup } from '@med-o/ui/radio';
import { componentRoute } from '../../../../../components/component-route';
import { RadioPlayground } from './playground';

const route = componentRoute(
  'radio',
  { Radio, RadioGroup },
  { playground: { stage: RadioPlayground, controls: ['size', 'orientation', 'isDisabled', 'isInvalid'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
