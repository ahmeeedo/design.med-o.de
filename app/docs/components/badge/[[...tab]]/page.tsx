/**
 * Badge at /docs/components/badge and its tabs, from content/docs/components/badge/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx. The Badge of the MDX examples is the one
 * every component page has; the Playground renders it through its stage, so the route passes only its examples.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { BadgeAnatomy, BadgeCountExample, BadgeDotExample, BadgeIconExample, BadgeSizes, StatusRow } from './examples';
import { BadgePlayground } from './playground';

const route = componentRoute('badge', { BadgeAnatomy, BadgeCountExample, BadgeDotExample, BadgeIconExample, BadgeSizes, StatusRow },
  // The dot wins over the icon, so the icon control shows while the dot is off, as in the story.
  { playground: { select: ChoiceSelect, stage: BadgePlayground, controls: ['tone', 'size', 'dot', 'icon'], when: { icon: { arg: 'dot', truthy: false } } } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
