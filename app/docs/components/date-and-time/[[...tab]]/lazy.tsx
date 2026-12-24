/**
 * The live parts of the Date & Time page load after the page (next/dynamic, client only), as the examples on Home do
 * (components/examples/lazy.tsx). The fields, pickers and calendars are about 40 kB of their own code, which took
 * the page over the JavaScript budget; the text, the tables and the headings are in the HTML at once.
 * A Skeleton of about each example's size keeps its place, so nothing below it moves when it arrives.
 */
'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@med-o/ui/progress';

/** A placeholder of the example's width and height while its code loads. */
const placeholder = (width: string, height: string) =>
  function Placeholder() {
    return <Skeleton shape="rect" width={width} height={height} />;
  };

/** Label, field and one line of help text. */
const FIELD_HEIGHT = 'var(--medo-size-width-3xs)';
/** A month view of the calendar. */
const CALENDAR_HEIGHT = 'var(--medo-size-width-xl)';

export const DateTimePlayground = dynamic(() => import('./playground').then((m) => m.DateTimePlayground), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-md)', FIELD_HEIGHT),
});

export const DateFieldExample = dynamic(() => import('./examples').then((m) => m.DateFieldExample), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-md)', FIELD_HEIGHT),
});

export const DatePickerExample = dynamic(() => import('./examples').then((m) => m.DatePickerExample), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-md)', FIELD_HEIGHT),
});

export const DateRangeExample = dynamic(() => import('./examples').then((m) => m.DateRangeExample), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-xl)', FIELD_HEIGHT),
});

export const TimeFieldExample = dynamic(() => import('./examples').then((m) => m.TimeFieldExample), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-md)', FIELD_HEIGHT),
});

export const CalendarExample = dynamic(() => import('./examples').then((m) => m.CalendarExample), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-xl)', CALENDAR_HEIGHT),
});

export const RangeCalendarExample = dynamic(() => import('./examples').then((m) => m.RangeCalendarExample), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-xl)', CALENDAR_HEIGHT),
});

export const DateSizes = dynamic(() => import('./examples').then((m) => m.DateSizes), {
  ssr: false,
  loading: placeholder('var(--medo-size-width-md)', FIELD_HEIGHT),
});
