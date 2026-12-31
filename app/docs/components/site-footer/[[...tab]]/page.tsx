/**
 * Site Footer at /docs/components/site-footer and its tabs, from content/docs/components/site-footer/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx. A footer needs its
 * links, so the Playground has a stage: the large footer of the Harbor website. Its size follows what it holds, so
 * the Playground has no controls; the three sizes stand under Variants.
 */
import { componentRoute } from '../../../../../components/component-route';
import { FooterGroupNames, FooterLarge, FooterMedium, FooterSmall } from './examples';

const route = componentRoute('site-footer', { FooterGroupNames, FooterLarge, FooterMedium, FooterSmall }, { playground: { stage: FooterLarge, controls: [] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
