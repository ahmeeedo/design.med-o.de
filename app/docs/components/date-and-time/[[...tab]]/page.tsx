/**
 * Date & Time at /docs/components/date-and-time and its tabs, from content/docs/components/date-and-time/. One route
 * per component page, so a page ships only its own components: components/component-route.tsx. The Playground and
 * the examples load after the page (lazy.tsx), to keep the page within the JavaScript budget.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  CalendarExample,
  DateFieldExample,
  DatePickerExample,
  DateRangeExample, DateSizes,
  DateTimePlayground,
  RangeCalendarExample,
  TimeFieldExample,
} from './lazy';

const route = componentRoute(
  'date-and-time',
  { DateFieldExample, DatePickerExample, DateRangeExample, DateSizes, TimeFieldExample, CalendarExample, RangeCalendarExample },
  { playground: { stage: DateTimePlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
