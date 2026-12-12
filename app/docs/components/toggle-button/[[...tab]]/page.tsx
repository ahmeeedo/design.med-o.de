/**
 * Toggle Button at /docs/components/toggle-button and its tabs, from content/docs/components/toggle-button/. One
 * route per component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  ToggleAnatomy,
  ToggleDisabled,
  ToggleFullWidth,
  ToggleIconOnly,
  ToggleNamesAction,
  ToggleNamesState,
  ToggleSegmented,
  ToggleSegmentedIcons,
  ToggleSingle,
  ToggleToolbar,
} from './examples';
import { ToggleButtonPlayground } from './playground';

const route = componentRoute(
  'toggle-button',
  { ToggleAnatomy, ToggleNamesAction, ToggleNamesState, ToggleSingle, ToggleIconOnly, ToggleSegmented, ToggleSegmentedIcons, ToggleFullWidth, ToggleToolbar, ToggleDisabled },
  { playground: { stage: ToggleButtonPlayground, controls: ['icon', 'size', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
