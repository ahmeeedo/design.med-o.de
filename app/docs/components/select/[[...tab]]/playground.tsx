/**
 * The Select on its docs page: the Playground stage. A Select needs its options, a width and, when it is invalid, a
 * message, and the leading icon is an element – so the stage brings them: the country field that the screen reader
 * steps of the page name. The Playground passes the control values by name (`size`, `selectionMode`, `leadingIcon`,
 * `clearable`, `isInvalid`, `isDisabled`). The field keeps its own value: you change it by picking an option.
 */
'use client';

import { Globe, MapPin } from 'lucide-react';
import { Option } from '@med-o/ui/list-box';
import { Select, type SelectProps } from '@med-o/ui/select';

const COUNTRIES = [
  { id: 'de', name: 'Germany' },
  { id: 'at', name: 'Austria' },
  { id: 'ch', name: 'Switzerland' },
  { id: 'nl', name: 'Netherlands' },
  { id: 'fr', name: 'France' },
  { id: 'it', name: 'Italy' },
  { id: 'es', name: 'Spain' },
  { id: 'pl', name: 'Poland' },
];

type Country = (typeof COUNTRIES)[number];

const ICONS = { globe: <Globe />, pin: <MapPin /> } as const;

/** The texts of the field, for one country and for several. */
const CONTENT = {
  single: { label: 'Country', description: 'Used for shipping and taxes.', error: 'Choose a country.' },
  multiple: { label: 'Shipping countries', description: 'Customers in these countries can order.', error: 'Choose at least one country.' },
} as const;

/** The stage centers its content, so the field would shrink to its text: a form column of 320 px gives it its width. */
const COLUMN = { flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' } as const;

/**
 * One country field in the chosen size, mode and state. It starts empty, with its placeholder. A multiple Select
 * starts with three values and a clearable one with a value, so the tags and the clear button show. A Select can’t
 * change its mode while mounted, and `defaultValue` only applies on mount – so the field mounts again when
 * `selectionMode` or `clearable` changes.
 */
export function SelectPlayground({
  size = 'md',
  selectionMode = 'single',
  leadingIcon = 'none',
  clearable = false,
  isInvalid = false,
  isDisabled = false,
}: {
  size?: SelectProps<Country>['size'];
  selectionMode?: 'single' | 'multiple';
  leadingIcon?: 'none' | keyof typeof ICONS;
  clearable?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
}) {
  const shared = {
    size,
    leadingIcon: leadingIcon === 'none' ? undefined : ICONS[leadingIcon],
    isInvalid,
    isDisabled,
    items: COUNTRIES,
  };
  const option = (country: Country) => <Option id={country.id}>{country.name}</Option>;
  return (
    <div style={COLUMN}>
      {selectionMode === 'multiple' ? (
        <Select
          key="multiple"
          selectionMode="multiple"
          defaultValue={['de', 'at', 'ch']}
          label={CONTENT.multiple.label}
          description={CONTENT.multiple.description}
          errorMessage={CONTENT.multiple.error}
          {...shared}
        >
          {option}
        </Select>
      ) : (
        <Select
          key={clearable ? 'clearable' : 'single'}
          clearable={clearable}
          defaultValue={clearable ? 'de' : undefined}
          label={CONTENT.single.label}
          description={CONTENT.single.description}
          errorMessage={CONTENT.single.error}
          {...shared}
        >
          {option}
        </Select>
      )}
    </div>
  );
}
