/**
 * Empty State at /docs/components/empty-state and its tabs, from content/docs/components/empty-state/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { EmptyStateAnatomy, EmptyStateExample, EmptyStateInCard, EmptyStateInTable, EmptyStateSize } from './examples';
import { EmptyStatePlayground } from './playground';

const route = componentRoute('empty-state', { EmptyStateAnatomy, EmptyStateExample, EmptyStateInCard, EmptyStateInTable, EmptyStateSize },
  {
    playground: {
      select: ChoiceSelect,
      stage: EmptyStatePlayground,
      controls: ['type', 'size', 'icon', 'illustration'],
    },
  },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
