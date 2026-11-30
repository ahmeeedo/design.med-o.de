/**
 * Button at /docs/components/button and its tabs, from content/docs/components/button/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { Button } from '@med-o/ui/button';
import { componentRoute } from '../../../../../components/component-route';

const route = componentRoute('button', { Button });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
