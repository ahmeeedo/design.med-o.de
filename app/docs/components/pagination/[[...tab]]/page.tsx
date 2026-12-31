/**
 * Pagination at /docs/components/pagination and its tabs, from content/docs/components/pagination/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { PreviousNext } from '@med-o/ui/previous-next';
import { componentRoute } from '../../../../../components/component-route';
import { PaginationExample, PaginationLinks, PaginationRows, PaginationShortLabel, PaginationSpec, PaginationState } from './examples';
import { PaginationPlayground } from './playground';

const route = componentRoute('pagination', { PreviousNext, PaginationExample, PaginationLinks, PaginationRows, PaginationShortLabel, PaginationSpec, PaginationState },
  { playground: { stage: PaginationPlayground, controls: ['variant', 'size', 'onPageSizeChange'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
