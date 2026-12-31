/**
 * The Rating on its docs page: the Playground stage. The value is a number and stays in Storybook, so the stage
 * brings an average of 4.5 and, with the number shown, how many people rated. The Playground passes the control
 * values by name (`size`, `showValue`, `isCompact`).
 */
'use client';

import { Rating, type RatingProps } from '@med-o/ui/rating';

export function RatingPlayground({ size, showValue, isCompact }: Pick<RatingProps, 'size' | 'showValue' | 'isCompact'>) {
  return (
    <Rating value={4.5} size={size} showValue={showValue} isCompact={isCompact}>
      {showValue && !isCompact ? '128 ratings' : undefined}
    </Rating>
  );
}
