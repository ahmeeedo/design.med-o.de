/**
 * Bottom Sheet at /docs/components/bottom-sheet and its tabs, from content/docs/components/bottom-sheet/. One route
 * per component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { SheetFilter, SheetMembers, SheetMove, SheetNotifications, SheetRename, SheetSort, SheetSpecimen } from './examples';
import { BottomSheetPlayground } from './playground';

const route = componentRoute(
  'bottom-sheet',
  { SheetNotifications, SheetSort, SheetMembers, SheetFilter, SheetMove, SheetRename, SheetSpecimen },
  { playground: { stage: BottomSheetPlayground, controls: ['height'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
