/**
 * Switch at /docs/components/switch and its tabs, from content/docs/components/switch/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { Switch } from '@med-o/ui/switch';
import { componentRoute } from '../../../../../components/component-route';
import { SwitchSaveFailed, SwitchSaving, SwitchSettingsList } from './examples';
import { SwitchPlayground } from './playground';

const route = componentRoute('switch', { Switch, SwitchSettingsList, SwitchSaving, SwitchSaveFailed }, { playground: { stage: SwitchPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
