/**
 * Divider at /docs/components/divider and its tabs, from content/docs/components/divider/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { Divider } from '@med-o/ui/divider';
import { componentRoute } from '../../../../../components/component-route';
import { DividerPlayground } from './playground';

const route = componentRoute('divider', { Divider }, { playground: { stage: DividerPlayground, controls: ['orientation'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
