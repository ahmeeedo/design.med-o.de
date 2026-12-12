/**
 * Checkbox at /docs/components/checkbox and its tabs, from content/docs/components/checkbox/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { Checkbox, CheckboxGroup } from '@med-o/ui/checkbox';
import { componentRoute } from '../../../../../components/component-route';
import { CheckboxDisabled, CheckboxSelectAll } from './examples';
import { CheckboxPlayground } from './playground';

const route = componentRoute('checkbox', { Checkbox, CheckboxGroup, CheckboxSelectAll, CheckboxDisabled }, { playground: { stage: CheckboxPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
