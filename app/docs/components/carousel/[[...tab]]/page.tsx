/**
 * Carousel at /docs/components/carousel and its tabs, from content/docs/components/carousel/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { CarouselAlbums, CarouselAutoplay, CarouselCovers, CarouselPlaylists, CarouselSpec, CarouselStage } from './examples';
import { CarouselPlayground } from './playground';

const route = componentRoute('carousel', { CarouselAlbums, CarouselAutoplay, CarouselCovers, CarouselPlaylists, CarouselSpec, CarouselStage },
  {
    // The title is free text and stays in Storybook.
    playground: { stage: CarouselPlayground, controls: ['layout', 'variant', 'itemSize', 'autoplay'] },
  },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
