/**
 * Search at /docs/components/search and its tabs, from content/docs/components/search/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx. The page documents the field, a result
 * and Quick search.
 */
import { SearchField } from '@med-o/ui/search-field';
import { componentRoute } from '../../../../../components/component-route';
import { QuickSearchExample, QuickSearchSpecimen, SearchExample, SearchHit, SearchHits } from './examples';
import { SearchPlayground } from './playground';

const route = componentRoute('search', { QuickSearchExample, QuickSearchSpecimen, SearchExample, SearchField, SearchHit, SearchHits }, { playground: { stage: SearchPlayground, controls: ['size', 'isDisabled'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
