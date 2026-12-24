/**
 * The examples of the Date & Time page. The fields take their values as `@internationalized/date` objects, which MDX
 * cannot write on the server, so every example takes its dates as text (`value="2026-10-12"`) and parses them here.
 * A field fills its container and the example frame centers its content, so every example also sets a width. All
 * dates are fixed, so the page looks the same every day, and every field has its own label, because all of them are
 * on one page.
 *
 * Times are set to 24 hours. With 12 hours, Node writes the space before AM and PM as a narrow no-break space and
 * Chromium as a plain one, so the page built on the server would not match the browser and hydration would fail.
 */
'use client';

import type { CSSProperties } from 'react';
import { isWeekend, parseDate, parseDateTime, parseTime } from '@internationalized/date';
import { useLocale } from 'react-aria-components';
import { Calendar, RangeCalendar } from '@med-o/ui/calendar';
import { DateField, TimeField } from '@med-o/ui/date-field';
import { DatePicker, DateRangePicker } from '@med-o/ui/date-picker';

/** One date or one time: as wide as a short form field. */
const FIELD: CSSProperties = { flexBasis: 'var(--medo-size-width-md)' };

/** Two dates or a date with a time: the segments never wrap, so these get more room. */
const WIDE: CSSProperties = { flexBasis: 'var(--medo-size-width-xl)' };

/** A calendar on its own has no surface. The panel stands in for the card or popover it sits on in a product. */
const PANEL: CSSProperties = {
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-md)',
  backgroundColor: 'var(--medo-color-surface-raised)',
};

/** The times of one morning, every 15 minutes. One is booked: it stays in the list, disabled, with the reason. */
const SLOTS = ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45'].map((time) => ({
  value: parseTime(time),
  isDisabled: time === '09:45',
  reason: time === '09:45' ? 'Booked' : undefined,
}));

/** See the note on times above. */
const HOURS = 24;

interface FieldProps {
  label: string;
  description?: string;
  size?: 'md' | 'lg';
  isReadOnly?: boolean;
}

/** A date to type, without a calendar. `value` as `1990-05-17`. */
export function DateFieldExample({ value, ...props }: FieldProps & { value?: string }) {
  return (
    <div style={FIELD}>
      <DateField {...props} defaultValue={value ? parseDate(value) : undefined} />
    </div>
  );
}

/**
 * A date picker. `value` as `2026-10-12`, or with a time (`2026-10-11T18:00`) for a date and time picker.
 * `closedOnWeekends` makes Saturdays and Sundays unavailable and is the message a date on a weekend shows.
 */
export function DatePickerExample({
  value,
  closedOnWeekends,
  ...props
}: FieldProps & {
  value?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  errorMessage?: string;
  closedOnWeekends?: string;
}) {
  const { locale } = useLocale();
  const withTime = value?.includes('T') ?? false;
  const date = !value ? undefined : withTime ? parseDateTime(value) : parseDate(value);
  return (
    <div style={withTime ? WIDE : FIELD}>
      <DatePicker
        {...props}
        defaultValue={date}
        granularity={withTime ? 'minute' : 'day'}
        hourCycle={withTime ? HOURS : undefined}
        isDateUnavailable={closedOnWeekends ? (day) => isWeekend(day, locale) : undefined}
        texts={closedOnWeekends ? { unavailable: closedOnWeekends } : undefined}
        validationBehavior={closedOnWeekends ? 'aria' : undefined}
      />
    </div>
  );
}

/** A date range picker. `start` and `end` as `2026-10-05`; `presets` adds the default list (Today … Last month). */
export function DateRangeExample({ start, end, presets, ...props }: FieldProps & { start: string; end: string; presets?: boolean }) {
  return (
    <div style={WIDE}>
      <DateRangePicker {...props} presets={presets} defaultValue={{ start: parseDate(start), end: parseDate(end) }} />
    </div>
  );
}

/** A time to type. `value` as `09:30`; `slots` adds the clock button with the fixed times of one morning. */
export function TimeFieldExample({ value, slots, ...props }: FieldProps & { value?: string; slots?: boolean }) {
  return (
    <div style={FIELD}>
      <TimeField {...props} hourCycle={HOURS} slots={slots ? SLOTS : undefined} defaultValue={value ? parseTime(value) : undefined} />
    </div>
  );
}

/** A calendar on the page, not in a popover. `label` is its accessible name, `value` the selected day. */
export function CalendarExample({ label, value }: { label: string; value: string }) {
  return (
    <div style={PANEL}>
      <Calendar aria-label={label} defaultValue={parseDate(value)} />
    </div>
  );
}

/** A range calendar on the page. One month, so it also fits a phone; the range picker shows two from 640 px. */
export function RangeCalendarExample({ label, start, end }: { label: string; start: string; end: string }) {
  return (
    <div style={PANEL}>
      <RangeCalendar aria-label={label} visibleMonths={1} defaultValue={{ start: parseDate(start), end: parseDate(end) }} />
    </div>
  );
}

/** The two sizes below each other, for the measures. */
export function DateSizes() {
  return (
    <div className="medo-stack medo-gap-group" style={{ inlineSize: 'var(--medo-size-width-md)' }}>
      <DatePicker aria-label="Medium example" defaultValue={parseDate('2026-10-12')} />
      <DatePicker size="lg" aria-label="Large example" defaultValue={parseDate('2026-10-12')} />
    </div>
  );
}
