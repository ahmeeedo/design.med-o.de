/**
 * Select at /docs/components/select and its tabs, from content/docs/components/select/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  SelectAnatomy,
  SelectApplyOnClose,
  SelectClearable,
  SelectFilters,
  SelectGroups,
  SelectInvalid,
  SelectLabelStart,
  SelectLanguage,
  SelectMultiple,
  SelectSizeSpec,
  SelectSpec,
  SelectSingle,
} from './examples';
import { SelectPlayground } from './playground';

const route = componentRoute(
  'select',
  {
    SelectAnatomy,
    SelectLanguage,
    SelectSingle,
    SelectMultiple,
    SelectClearable,
    SelectGroups,
    SelectLabelStart,
    SelectFilters,
    SelectApplyOnClose,
    SelectInvalid,
    SelectSizeSpec,
  SelectSpec,
    },
  { playground: { stage: SelectPlayground, controls: ['size', 'selectionMode', 'leadingIcon', 'clearable', 'isInvalid', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
