/**
 * Stack at /docs/components/stack and its tabs, from content/docs/components/stack/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { TextField } from '@med-o/ui/text-field';
import { componentRoute } from '../../../../../components/component-route';
import { StackPlayground } from './playground';

const route = componentRoute(
  'stack',
  { TextField },
  { playground: { stage: StackPlayground, controls: ['direction', 'gap', 'align', 'justify', 'wrap', 'children'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
