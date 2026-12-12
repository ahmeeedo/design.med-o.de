/**
 * Image & Media on its docs page: the Playground stage. An image needs a file, an alt text and a width, and its badge
 * is an element, so the composition lives here on the client. The Playground passes the control values by name
 * (`ratio`, `fit`, `radius`, `overlay`, `badge`, `play`); "none" stands for a part that is left out.
 */
'use client';

import { Badge } from '@med-o/ui/badge';
import { Image, type ImageProps } from '@med-o/ui/image';

/** As wide as an image in a content column, and narrower when the stage is. */
const WIDTH = { flexBasis: 'var(--medo-size-width-3xl)' } as const;

const OVERLAY = { title: 'Ridge trail at sunrise', meta: 'Tour · 4 h 30 min' } as const;

/** One photo of a tour, with the overlay, the badge and the play button on request. */
export function ImagePlayground({
  ratio = '16:9',
  fit = 'cover',
  radius = 'md',
  overlay = 'none',
  badge = 'none',
  play = 'none',
}: Pick<ImageProps, 'ratio' | 'fit' | 'radius'> & {
  overlay?: 'none' | 'bottom' | 'top';
  badge?: 'none' | 'featured';
  play?: 'none' | 'md' | 'lg';
}) {
  return (
    <div style={WIDTH}>
      <Image
        src="/examples/landscape-day.jpg"
        alt="Sun above green hills on a clear morning"
        width={800}
        height={534}
        ratio={ratio}
        fit={fit}
        radius={radius}
        overlay={overlay === 'none' ? undefined : { ...OVERLAY, position: overlay }}
        badge={badge === 'featured' ? <Badge size="sm">Featured</Badge> : undefined}
        play={play === 'none' ? undefined : play}
      />
    </div>
  );
}
