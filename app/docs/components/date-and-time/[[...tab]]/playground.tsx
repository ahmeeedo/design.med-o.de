/**
 * Date & Time on its docs page: the Playground stage. A date picker needs a label, a value and a width – it fills
 * its container, and the stage centers its content – so the stage gives it all three. The Playground passes the
 * control values by name (`size`, `granularity`, `showWeekNumbers`, `overlay`, `isRequired`, `isDisabled`). The picker
 * keeps its own value: you type it or pick it in the calendar.
 */
'use client';

import { parseDate, parseDateTime } from '@internationalized/date';
import { DatePicker } from '@med-o/ui/date-picker';

/** The date the picker starts with, alone and with a time. A fixed day, so the page looks the same every day. */
const VALUE = {
  day: parseDate('2026-10-12'),
  minute: parseDateTime('2026-10-12T09:30'),
} as const;

/**
 * One date picker in a column as wide as a form field. With `granularity="minute"` the value gets a time, so the
 * picker starts again with a value of that kind.
 */
export function DateTimePlayground({
  size = 'md',
  granularity = 'day',
  showWeekNumbers = false,
  overlay = 'auto',
  isRequired = false,
  isDisabled = false,
}: {
  size?: 'md' | 'lg';
  granularity?: 'day' | 'minute';
  showWeekNumbers?: boolean;
  overlay?: 'auto' | 'popover' | 'sheet';
  isRequired?: boolean;
  isDisabled?: boolean;
}) {
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-xl)' }}>
      <DatePicker
        key={granularity}
        label="Appointment date"
        defaultValue={VALUE[granularity]}
        size={size}
        granularity={granularity}
        showWeekNumbers={showWeekNumbers}
        overlay={overlay}
        isRequired={isRequired}
        isDisabled={isDisabled}
      />
    </div>
  );
}
