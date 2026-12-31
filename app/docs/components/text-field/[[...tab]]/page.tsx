/**
 * Text Field at /docs/components/text-field and its tabs, from content/docs/components/text-field/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { TextField } from '@med-o/ui/text-field';
import { componentRoute } from '../../../../../components/component-route';
import { ClearableField, FieldWidth, IconTextField, TextFieldAnatomy } from './examples';
import { TextFieldPlayground } from './playground';

const route = componentRoute(
  'text-field',
  { TextField, TextFieldAnatomy, ClearableField, FieldWidth, IconTextField },
  { playground: { stage: TextFieldPlayground, controls: ['size', 'leadingIcon', 'trailing', 'isRequired', 'isInvalid', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
