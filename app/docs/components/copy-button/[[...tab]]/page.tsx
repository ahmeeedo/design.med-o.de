/**
 * Copy Button at /docs/components/copy-button and its tabs, from content/docs/components/copy-button/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx. The Playground has a
 * stage that shows the icon button and the one with a label side by side.
 */
import { CopyButton, CopyValue } from '@med-o/ui/copy-button';
import { componentRoute } from '../../../../../components/component-route';
import { CopyAnatomy, CopyBeside, CopyInField, CopySizes } from './examples';
import { CopyButtonPlayground } from './playground';

const route = componentRoute('copy-button', { CopyButton, CopyValue, CopyAnatomy, CopyBeside, CopyInField, CopySizes }, { playground: { stage: CopyButtonPlayground, controls: ['variant', 'size', 'isDisabled'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
