/**
 * Alert Dialog at /docs/components/alert-dialog and its tabs, from content/docs/components/alert-dialog/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { AlertDialogAnatomy, AlertDialogExample, AlertDialogFailed, AlertDialogSpecimen } from './examples';
import { AlertDialogPlayground } from './playground';

const route = componentRoute(
  'alert-dialog',
  { AlertDialogAnatomy, AlertDialogExample, AlertDialogFailed, AlertDialogSpecimen },
  { playground: { stage: AlertDialogPlayground, controls: ['tone'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
