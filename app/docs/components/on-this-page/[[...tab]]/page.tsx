/**
 * On this page at /docs/components/on-this-page and its tabs, from content/docs/components/on-this-page/. One route
 * per component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { OnThisPageAnatomy, OnThisPageDisclosure, OnThisPageLongLabels, OnThisPagePlayground, OnThisPageRail, OnThisPageShortLabels, OnThisPageState } from './playground';

const route = componentRoute('on-this-page', { OnThisPageAnatomy, OnThisPageDisclosure, OnThisPageLongLabels, OnThisPageRail, OnThisPageShortLabels, OnThisPageState },
  { playground: { stage: OnThisPagePlayground, controls: ['variant'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
