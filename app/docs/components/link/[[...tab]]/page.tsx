/**
 * Link at /docs/components/link and its tabs, from content/docs/components/link/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { Link } from '@med-o/ui/link';
import { componentRoute } from '../../../../../components/component-route';
import { LinkPlayground } from './playground';

const route = componentRoute('link', { Link }, { playground: { stage: LinkPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
