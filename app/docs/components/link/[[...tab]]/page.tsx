/**
 * Link at /docs/components/link and its tabs, from content/docs/components/link/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { Link } from '@med-o/ui/link';
import { componentRoute } from '../../../../../components/component-route';
import { LinkPlayground } from './playground';

// Size and arrow apply to a standalone link only, so their controls show for it alone, as in the story.
const route = componentRoute(
  'link',
  { Link },
  {
    playground: {
      stage: LinkPlayground,
      when: { size: { arg: 'variant', eq: 'standalone' }, arrow: { arg: 'variant', eq: 'standalone' } },
    },
  },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
