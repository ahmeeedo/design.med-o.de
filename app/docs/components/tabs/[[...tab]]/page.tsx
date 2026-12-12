/**
 * Tabs at /docs/components/tabs and its tabs, from content/docs/components/tabs/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  TabsAnatomy,
  TabsCounts,
  TabsDisabled,
  TabsFullWidth,
  TabsIcons,
  TabsLabels,
  TabsNouns,
  TabsOverflow,
  TabsSentences,
} from './examples';
import { TabsPlayground } from './playground';

const route = componentRoute(
  'tabs',
  { TabsAnatomy, TabsNouns, TabsSentences, TabsLabels, TabsIcons, TabsCounts, TabsFullWidth, TabsDisabled, TabsOverflow },
  { playground: { stage: TabsPlayground, controls: ['size', 'fullWidth', 'isDisabled'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
