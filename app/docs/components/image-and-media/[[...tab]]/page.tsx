/**
 * Image & Media at /docs/components/image-and-media and its tabs, from content/docs/components/image-and-media/. One
 * route per component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { EmbedExample, FigureExample, ImageExample, MediaAnatomy, VideoThumbnail } from './examples';
import { ImagePlayground } from './playground';

const route = componentRoute(
  'image-and-media',
  { ImageExample, MediaAnatomy, VideoThumbnail, FigureExample, EmbedExample },
  {
    playground: {
      select: ChoiceSelect,
      stage: ImagePlayground,
      controls: ['ratio', 'fit', 'radius', 'overlay', 'badge', 'play'],
    },
  },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
