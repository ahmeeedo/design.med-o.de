/**
 * Tag at /docs/components/tag and its tabs, from content/docs/components/tag/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx. A tag group needs its tags and, to remove or
 * select them, its state, so the Playground has a stage. `label` and `description` are text controls and stay in
 * Storybook.
 */
import { componentRoute } from '../../../../../components/component-route';
import { TagAnatomy, TagDisabled, TagEmpty, TagFilterMultiple, TagFilterSingle, TagIcons, TagLongLabel, TagNamesAction, TagNamesValue, TagRemovable, TagSizes, TagState } from './examples';
import { TagPlayground } from './playground';

const route = componentRoute('tag', { TagAnatomy, TagDisabled, TagEmpty, TagFilterMultiple, TagFilterSingle, TagIcons, TagLongLabel, TagNamesAction, TagNamesValue, TagRemovable, TagSizes, TagState },
  { playground: { stage: TagPlayground, controls: ['size', 'selectionMode'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
