/**
 * Alert at /docs/components/alert and its tabs, from content/docs/components/alert/. One route per component page, so
 * a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { AlertActions, AlertAnatomy, AlertBanner, AlertDismissible, AlertMessage } from './examples';
import { AlertPlayground } from './playground';

const route = componentRoute(
  'alert',
  {
    AlertAnatomy,
    AlertMessage,
    AlertActions,
    AlertDismissible,
    AlertBanner,
  },
  {
    playground: {
      stage: AlertPlayground,
      controls: ['tone', 'variant', 'actions', 'onDismiss'],
    },
  },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
