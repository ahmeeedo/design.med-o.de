/**
 * Number Field at /docs/components/number-field and its tabs, from content/docs/components/number-field/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { NumberField } from '@med-o/ui/number-field';
import { TextField } from '@med-o/ui/text-field';
import { componentRoute } from '../../../../../components/component-route';
import { NumberFieldPlayground } from './playground';

const route = componentRoute(
  'number-field',
  { NumberField, TextField },
  { playground: { stage: NumberFieldPlayground, controls: ['size', 'showButtons', 'isRequired', 'isInvalid', 'isReadOnly', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
