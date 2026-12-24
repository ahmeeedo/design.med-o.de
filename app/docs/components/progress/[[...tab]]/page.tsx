/**
 * Progress at /docs/components/progress and its tabs, from content/docs/components/progress/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { ProgressBar, Spinner } from '@med-o/ui/progress';
import { componentRoute } from '../../../../../components/component-route';
import { ProgressAnatomy, ProgressFileRow, ProgressPanel, SkeletonProfile, SpinnerSizes } from './examples';
import { ProgressPlayground } from './playground';

const route = componentRoute(
  'progress',
  { ProgressBar, Spinner, ProgressAnatomy, ProgressFileRow, ProgressPanel, SkeletonProfile, SpinnerSizes },
  { playground: { stage: ProgressPlayground, controls: ['size', 'status', 'showValue'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
