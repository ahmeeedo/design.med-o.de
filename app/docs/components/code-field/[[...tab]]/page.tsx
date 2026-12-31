/**
 * Code Field at /docs/components/code-field and its tabs, from content/docs/components/code-field/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx. The Playground has a
 * stage that brings the label; two groups show only for six or eight places, as in the story.
 */
import { CodeField } from '@med-o/ui/code-field';
import { componentRoute } from '../../../../../components/component-route';
import { CodeChecked, CodeSizes } from './examples';
import { CodeFieldPlayground } from './playground';

const route = componentRoute('code-field', { CodeField, CodeChecked, CodeSizes },
  { playground: { stage: CodeFieldPlayground, controls: ['length', 'variant', 'size', 'characters', 'grouped', 'isMasked', 'isDisabled', 'isInvalid'], when: { grouped: { arg: 'length', neq: '4' } } } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
