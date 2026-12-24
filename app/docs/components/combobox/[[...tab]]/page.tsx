/**
 * Combobox at /docs/components/combobox and its tabs, from content/docs/components/combobox/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ComboboxCountry, ComboboxFilter, ComboboxPeople, ComboboxServer, ComboboxSpec, ComboboxTags } from './examples';
import { ComboboxPlayground } from './playground';

const route = componentRoute(
  'combobox',
  { ComboboxPeople, ComboboxTags, ComboboxCountry, ComboboxServer, ComboboxFilter, ComboboxSpec },
  { playground: { stage: ComboboxPlayground, controls: ['size', 'selectionMode', 'leadingIcon', 'overlay', 'isInvalid', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
