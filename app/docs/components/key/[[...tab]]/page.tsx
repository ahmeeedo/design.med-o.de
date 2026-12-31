/**
 * Key at /docs/components/key and its tabs, from content/docs/components/key/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx. A Key is complete with its text, but the
 * Playground shows a key people know (Esc) instead of the name of the component, so it has a stage.
 */
import { Key, Shortcut } from '@med-o/ui/key';
import { componentRoute } from '../../../../../components/component-route';
import { KeyArrows, KeyInText, KeyInverse, KeyList, KeySizes, KeyWithPlus } from './examples';
import { KeyPlayground } from './playground';

const route = componentRoute('key', { Key, Shortcut, KeyArrows, KeyInText, KeyInverse, KeyList, KeySizes, KeyWithPlus }, { playground: { stage: KeyPlayground, controls: ['variant', 'size'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
