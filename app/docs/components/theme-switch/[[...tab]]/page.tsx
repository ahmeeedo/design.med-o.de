/**
 * Theme Switch at /docs/components/theme-switch and its tabs, from content/docs/components/theme-switch/. One route
 * per component page, so a page ships only its own components: components/component-route.tsx. The examples and the
 * Playground stage keep their choice to themselves, so they do not change the theme of this site.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ThemeSwitchDemo, ThemeSwitchSizes, ThemeSwitchWrong } from './examples';
import { ThemeSwitchPlayground } from './playground';

const route = componentRoute('theme-switch', { ThemeSwitchDemo, ThemeSwitchSizes, ThemeSwitchWrong },
  { playground: { stage: ThemeSwitchPlayground, controls: ['variant', 'size', 'content'], when: { content: { arg: 'variant', eq: 'segmented' } } } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
