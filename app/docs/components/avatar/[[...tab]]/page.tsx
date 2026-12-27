/**
 * Avatar at /docs/components/avatar and its tabs, from content/docs/components/avatar/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx. The MDX writes single avatars
 * itself and takes the surface, the person row, the sizes and the group from examples.tsx.
 */
import { Avatar } from '@med-o/ui/avatar';
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { AvatarAnatomy, AvatarAssignees, AvatarPerson, AvatarRow, AvatarSizes } from './examples';
import { AvatarPlayground } from './playground';

const route = componentRoute('avatar', { Avatar, AvatarAnatomy, AvatarAssignees, AvatarPerson, AvatarRow, AvatarSizes },
  { playground: { select: ChoiceSelect, stage: AvatarPlayground, controls: ['size', 'shape', 'status', 'src'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
