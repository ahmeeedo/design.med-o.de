/**
 * Inline code at /docs/components/inline-code and its tabs, from content/docs/components/inline-code/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { Code } from '@med-o/ui/code';
import { componentRoute } from '../../../../../components/component-route';
import { InlineCodeText } from './examples';
import { InlineCodePlayground } from './playground';

const route = componentRoute('inline-code', { Code, InlineCodeText }, { playground: { stage: InlineCodePlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
