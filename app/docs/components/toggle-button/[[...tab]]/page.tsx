/**
 * Toggle Button at /docs/components/toggle-button and its tabs, from content/docs/components/toggle-button/. One
 * route per component page, so a page ships only its own components: components/component-route.tsx.
 */
import { ToggleButton } from '@med-o/ui/toggle-button';
import { componentRoute } from '../../../../../components/component-route';
import {
  ToggleAnatomy,
  ToggleFullWidth,
  ToggleIconOnly,
  ToggleNamesAction,
  ToggleNamesState,
  ToggleSegmented,
  ToggleSegmentedIcons,
  ToggleSingle,
  ToggleSizeSpec,
  ToggleToolbar,
} from './examples';
import { ToggleButtonPlayground } from './playground';

const route = componentRoute(
  'toggle-button',
  {
    ToggleButton,
    ToggleAnatomy,
    ToggleSizeSpec,
    ToggleNamesAction,
    ToggleNamesState,
    ToggleSingle,
    ToggleIconOnly,
    ToggleSegmented,
    ToggleSegmentedIcons,
    ToggleFullWidth,
    ToggleToolbar,
  },
  { playground: { stage: ToggleButtonPlayground, controls: ['icon', 'size', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
