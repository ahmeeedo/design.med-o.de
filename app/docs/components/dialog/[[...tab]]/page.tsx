/**
 * Dialog at /docs/components/dialog and its tabs, from content/docs/components/dialog/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { DialogAnatomy, DialogBlocking, DialogCreate, DialogDanger, DialogDetails, DialogFullscreen, DialogPending, DialogRename, DialogSheet, DialogSpecimen, DialogTerms, DialogUnsaved } from './examples';
import { DialogPlayground } from './playground';

const route = componentRoute('dialog', { DialogAnatomy, DialogBlocking, DialogCreate, DialogDanger, DialogDetails, DialogFullscreen, DialogPending, DialogRename, DialogSheet, DialogSpecimen, DialogTerms, DialogUnsaved },
  { playground: { stage: DialogPlayground, controls: ['size', 'overlay', 'primaryAction', 'showClose', 'isDirty'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
