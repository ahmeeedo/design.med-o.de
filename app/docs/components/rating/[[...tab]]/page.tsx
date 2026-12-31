/**
 * Rating at /docs/components/rating and its tabs, from content/docs/components/rating/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx. The value of a Rating is a number,
 * which the Playground has no control for, so a stage brings it.
 */
import { Rating, RatingField } from '@med-o/ui/rating';
import { componentRoute } from '../../../../../components/component-route';
import { RatingSizes } from './examples';
import { RatingPlayground } from './playground';

const route = componentRoute('rating', { Rating, RatingField, RatingSizes }, { playground: { stage: RatingPlayground, controls: ['size', 'showValue', 'isCompact'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
