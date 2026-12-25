/**
 * The Carousel's Playground stage. A carousel needs its items, so the stage renders them: album tiles in a row, the
 * covers alone as single slides. The Playground passes the control values by name (`layout`, `variant`, `itemSize`,
 * `autoplay`). Autoplay is off until its switch is turned on; a new key starts every change from the first slide.
 */
'use client';

import { Carousel } from '@med-o/ui/carousel';
import { ROW, SINGLE, albumCovers, albumPictures, albumTiles } from './examples';

interface Values {
  layout?: 'single' | 'row';
  variant?: 'base' | 'aesthetic';
  itemSize?: 'sm' | 'md' | 'lg';
  autoplay?: boolean;
}

export function CarouselPlayground({ layout = 'row', variant, itemSize, autoplay }: Values) {
  const single = layout === 'single';
  const large = variant === 'aesthetic';
  return (
    <Carousel
      key={`${layout}-${autoplay}`}
      title={single ? 'Album of the day' : 'New releases'}
      headingLevel={3}
      layout={layout}
      variant={variant}
      itemSize={itemSize}
      autoplay={autoplay}
      viewAll={single ? undefined : { href: '#', label: 'View all new releases' }}
      style={single && !large ? SINGLE : ROW}
    >
      {large ? albumPictures(single ? 5 : undefined) : single ? albumCovers(5) : albumTiles()}
    </Carousel>
  );
}
