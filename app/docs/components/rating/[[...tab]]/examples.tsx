/**
 * The example of the Rating page's MDX that needs a layout: the three sizes below each other, so each height has its
 * own line in a Measure.
 */
'use client';

import { Stack } from '@med-o/ui/layout';
import { Rating } from '@med-o/ui/rating';

export function RatingSizes() {
  return (
    <Stack gap="content" align="start">
      <Rating value={4.5} size="sm" />
      <Rating value={4.5} />
      <Rating value={4.5} size="lg" />
    </Stack>
  );
}
