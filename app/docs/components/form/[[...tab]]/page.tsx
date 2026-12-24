/**
 * Form at /docs/components/form and its tabs, from content/docs/components/form/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  FormAnatomy, FormSpec,
  FormFieldErrors,
  FormMessageClear,
  FormMessageVague,
  FormPending,
  FormSaveFailed,
  FormServerError,
  FormWholeError,
} from './examples';
import { FormPlayground } from './playground';

const route = componentRoute(
  'form',
  { FormAnatomy, FormSpec, FormFieldErrors, FormServerError, FormWholeError, FormSaveFailed, FormPending, FormMessageClear, FormMessageVague },
  { playground: { stage: FormPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
