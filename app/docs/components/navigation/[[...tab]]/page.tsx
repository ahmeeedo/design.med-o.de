/**
 * Navigation at /docs/components/navigation and its tabs, from content/docs/components/navigation/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { NavigationAccount, NavigationApp, NavigationAppHeaderSpec, NavigationForm, NavigationHeaderSpec, NavigationHelpSite, NavigationLabels, NavigationListSpec, NavigationSite, NavigationSkipLink, NavigationState, NavigationTabBar, NavigationTabBarSpec, NavigationTree } from './examples';
import { NavigationPlayground } from './playground';

const route = componentRoute('navigation', { NavigationAccount, NavigationApp, NavigationAppHeaderSpec, NavigationForm, NavigationHeaderSpec, NavigationHelpSite, NavigationLabels, NavigationListSpec, NavigationSite, NavigationSkipLink, NavigationState, NavigationTabBar, NavigationTabBarSpec, NavigationTree },
  { playground: { stage: NavigationPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
