/**
 * The Slider on its docs page: the Playground stage. A slider needs a label, a range and a format, and it fills its
 * container – so the stage gives it a realistic setting and a width. The Playground passes the control values by name
 * (`showValue`, `showTicks`, `showMinMax`, `isDisabled`). The slider keeps its own value: you change it by dragging.
 */
'use client';

import { Slider } from '@med-o/ui/slider';

/** Outside the component, so the slider keeps one number format. */
const PERCENT = { style: 'percent', maximumFractionDigits: 0 } as const;

/**
 * A volume from 0 to 100 % in steps of 1 %. Ticks need 10 steps or fewer, so with ticks the step is 20 %; the slider
 * starts again at 40 % then, because a value between two ticks would not sit on a mark.
 */
export function SliderPlayground({
  showValue = true,
  showTicks = false,
  showMinMax = false,
  isDisabled = false,
}: {
  showValue?: boolean;
  showTicks?: boolean;
  showMinMax?: boolean;
  isDisabled?: boolean;
}) {
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-xl)' }}>
      <Slider
        key={showTicks ? 'ticks' : 'free'}
        label="Volume"
        defaultValue={0.4}
        maxValue={1}
        step={showTicks ? 0.2 : 0.01}
        formatOptions={PERCENT}
        showValue={showValue}
        showTicks={showTicks}
        showMinMax={showMinMax}
        isDisabled={isDisabled}
      />
    </div>
  );
}
