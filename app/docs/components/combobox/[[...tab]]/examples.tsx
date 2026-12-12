/**
 * The examples of the Combobox page. A combobox takes its options from a list and a render function, its icon as an
 * element, and some of its variants hold state (new tags, a server search, a filter), so all of them live here on the
 * client. Every example takes its label from the MDX: all fields are on one page and each needs its own name.
 */
'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Key } from 'react-aria-components';
import { Search, User } from 'lucide-react';
import { Combobox } from '@med-o/ui/combobox';
import { ListBoxSection, Option } from '@med-o/ui/list-box';

/** A field fills its container. The example frame centers its content, so the field gets the width of a form column. */
const FIELD: CSSProperties = { flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' };

/**
 * The same on surface/default, as in a product: a disabled or read-only field has the color of the example frame and
 * would disappear on it.
 */
const PANEL: CSSProperties = {
  ...FIELD,
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-md)',
  backgroundColor: 'var(--medo-color-surface-default)',
};

type Size = 'sm' | 'md' | 'lg';
type Overlay = 'auto' | 'popover' | 'sheet';

/* ---------- People ---------- */

interface Person {
  id: string;
  name: string;
  team: string;
}

/** The members of one workspace. “mul” finds two of them, with and without an umlaut. */
const PEOPLE: Person[] = [
  { id: 'mueller', name: 'Anna Müller', team: 'Design' },
  { id: 'lorenz', name: 'Ben Lorenz', team: 'Engineering' },
  { id: 'cetin', name: 'Can Çetin', team: 'Engineering' },
  { id: 'mulder', name: 'Daan Mulder', team: 'Finance' },
  { id: 'eriksson', name: 'Erik Eriksson', team: 'Product' },
  { id: 'fischer', name: 'Fiona Fischer', team: 'Design' },
  { id: 'garcia', name: 'Gabriel García', team: 'Marketing' },
  { id: 'hansen', name: 'Hanna Hansen', team: 'Support' },
  { id: 'ilic', name: 'Ivan Ilić', team: 'Engineering' },
  { id: 'jensen', name: 'Julia Jensen', team: 'Sales' },
  { id: 'kaya', name: 'Kemal Kaya', team: 'Product' },
  { id: 'lehmann', name: 'Lea Lehmann', team: 'Legal' },
];

export type PeopleIcon = 'none' | 'search' | 'user';

const ICONS: Record<PeopleIcon, ReactNode> = { none: undefined, search: <Search />, user: <User /> };

const person = (item: Person) => (
  <Option id={item.id} description={item.team}>
    {item.name}
  </Option>
);

/**
 * A field that picks one member of the workspace, or several with `selectionMode="multiple"`. `defaultValue` takes
 * the id of a person, or a list of ids. `onPanel` puts the field on surface/default.
 */
export function ComboboxPeople({
  label,
  selectionMode = 'single',
  defaultValue,
  icon = 'none',
  onPanel = false,
  ...props
}: {
  label: string;
  description?: string;
  placeholder?: string;
  errorMessage?: string;
  selectionMode?: 'single' | 'multiple';
  defaultValue?: string | string[];
  size?: Size;
  icon?: PeopleIcon;
  overlay?: Overlay;
  isRequired?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  onPanel?: boolean;
}) {
  const shared = { ...props, label, leadingIcon: ICONS[icon], defaultItems: PEOPLE };
  return (
    <div style={onPanel ? PANEL : FIELD}>
      {/* The key starts a new field when the mode changes, so each mode gets its own default value. */}
      {selectionMode === 'multiple' ? (
        <Combobox<Person, 'multiple'> key="multiple" {...shared} selectionMode="multiple" defaultValue={Array.isArray(defaultValue) ? defaultValue : []}>
          {person}
        </Combobox>
      ) : (
        <Combobox<Person> key="single" {...shared} defaultValue={typeof defaultValue === 'string' ? defaultValue : null}>
          {person}
        </Combobox>
      )}
    </div>
  );
}

/* ---------- Tags ---------- */

const TAGS = ['Budget', 'Contract', 'Draft', 'Invoice', 'Quarterly report', 'Receipt', 'Tax', 'Template'].map((name) => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
}));

/** Tags of a file. Text that matches no tag shows an “Add …” row; picking it adds the tag to the list and selects it. */
export function ComboboxTags({ label }: { label: string }) {
  const [tags, setTags] = useState(TAGS);
  const [value, setValue] = useState<Key[]>(['invoice']);
  return (
    <div style={FIELD}>
      <Combobox<(typeof TAGS)[number], 'multiple'>
        label={label}
        description="Type a new tag and choose “Add …”."
        selectionMode="multiple"
        value={value}
        onChange={setValue}
        defaultItems={tags}
        onCreate={(text) => {
          const id = text.toLowerCase().replace(/\s+/g, '-');
          setTags((list) => (list.some((tag) => tag.id === id) ? list : [...list, { id, name: text }]));
          return id;
        }}
      >
        {(tag) => <Option id={tag.id}>{tag.name}</Option>}
      </Combobox>
    </div>
  );
}

/* ---------- Groups ---------- */

interface Region {
  id: string;
  name: string;
  countries: { id: string; name: string }[];
}

const REGIONS: Region[] = [
  {
    id: 'europe',
    name: 'Europe',
    countries: [
      { id: 'at', name: 'Austria' },
      { id: 'be', name: 'Belgium' },
      { id: 'fr', name: 'France' },
      { id: 'de', name: 'Germany' },
      { id: 'nl', name: 'Netherlands' },
      { id: 'ch', name: 'Switzerland' },
    ],
  },
  {
    id: 'americas',
    name: 'Americas',
    countries: [
      { id: 'br', name: 'Brazil' },
      { id: 'ca', name: 'Canada' },
      { id: 'mx', name: 'Mexico' },
      { id: 'us', name: 'United States' },
    ],
  },
  {
    id: 'asia',
    name: 'Asia',
    countries: [
      { id: 'in', name: 'India' },
      { id: 'jp', name: 'Japan' },
      { id: 'sg', name: 'Singapore' },
      { id: 'kr', name: 'South Korea' },
    ],
  },
];

/** The countries of an invoice address, grouped by region. Typing keeps the groups that still have a match. */
export function ComboboxCountry({ label }: { label: string }) {
  return (
    <div style={FIELD}>
      <Combobox<Region> label={label} defaultValue="de" defaultItems={REGIONS}>
        {(region) => (
          <ListBoxSection id={region.id} title={region.name} items={region.countries}>
            {(country) => <Option id={country.id}>{country.name}</Option>}
          </ListBoxSection>
        )}
      </Combobox>
    </div>
  );
}

/* ---------- Server search ---------- */

interface Customer {
  id: string;
  name: string;
  city: string;
}

const CUSTOMERS: Customer[] = [
  { id: 'c-1042', name: 'Bluewater Optics', city: 'Hamburg' },
  { id: 'c-1077', name: 'Greenfield Labs', city: 'Munich' },
  { id: 'c-1103', name: 'Harbor Dental', city: 'Rotterdam' },
  { id: 'c-1118', name: 'Hillcrest Care', city: 'Vienna' },
  { id: 'c-1156', name: 'Lakeside Pharmacy', city: 'Zurich' },
  { id: 'c-1201', name: 'Maple Street Practice', city: 'Toronto' },
  { id: 'c-1239', name: 'Northwind Clinic', city: 'Copenhagen' },
  { id: 'c-1264', name: 'Oakwood Medical', city: 'Berlin' },
  { id: 'c-1290', name: 'Riverside Physio', city: 'Cologne' },
  { id: 'c-1312', name: 'Stonebridge Dental', city: 'Dublin' },
  { id: 'c-1345', name: 'Summit Radiology', city: 'Denver' },
  { id: 'c-1388', name: 'Westpark Clinic', city: 'Frankfurt' },
];

/** How long the stand-in for the server takes to answer, in ms: long enough to see the loading row. */
const ANSWER_AFTER = 900;

/**
 * A search that a server answers: the field gets `items`, `inputValue`, `onInputChange` and `isLoading`, and does
 * not filter itself. The search starts at 2 characters. While an answer is on its way, the results before it stay.
 */
export function ComboboxServer({ label }: { label: string }) {
  const [text, setText] = useState('');
  const [items, setItems] = useState<Customer[]>([]);
  const [isLoading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (next: string) => {
    setText(next);
    clearTimeout(timer.current);
    const query = next.trim().toLowerCase();
    if (query.length < 2) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      setItems(CUSTOMERS.filter((customer) => customer.name.toLowerCase().includes(query)));
      setLoading(false);
    }, ANSWER_AFTER);
  };

  return (
    <div style={FIELD}>
      <Combobox<Customer>
        label={label}
        description="Type at least 2 letters of the name."
        leadingIcon={<Search />}
        items={items}
        inputValue={text}
        onInputChange={search}
        onChange={(key) => {
          // With the text in your own state, the field does not write the chosen name into it: do it here.
          const chosen = CUSTOMERS.find((customer) => customer.id === key);
          if (!chosen) return;
          clearTimeout(timer.current);
          setText(chosen.name);
          setItems([chosen]);
          setLoading(false);
        }}
        isLoading={isLoading}
        noResultsMessage={(typed) => (typed.length < 2 ? 'Type at least 2 letters' : `No results for “${typed}”`)}
      >
        {(customer) => (
          <Option id={customer.id} description={customer.city}>
            {customer.name}
          </Option>
        )}
      </Combobox>
    </div>
  );
}

/* ---------- Filter ---------- */

const TEAMS = [
  { id: 'design', name: 'Design', files: 48 },
  { id: 'engineering', name: 'Engineering', files: 132 },
  { id: 'finance', name: 'Finance', files: 86 },
  { id: 'legal', name: 'Legal', files: 27 },
  { id: 'marketing', name: 'Marketing', files: 64 },
  { id: 'operations', name: 'Operations', files: 39 },
  { id: 'people', name: 'People', files: 21 },
  { id: 'procurement', name: 'Procurement', files: 18 },
  { id: 'product', name: 'Product', files: 73 },
  { id: 'research', name: 'Research', files: 35 },
  { id: 'sales', name: 'Sales', files: 57 },
  { id: 'support', name: 'Support', files: 44 },
];

/** The files of the chosen teams, or of all teams while none is chosen. */
const filesOf = (keys: Key[]) => TEAMS.filter((team) => keys.length === 0 || keys.includes(team.id)).reduce((sum, team) => sum + team.files, 0);

/**
 * A filter in a sheet: the selection applies once, when the sheet closes. The button of the sheet says how many files
 * the selection gives, and the line below the field shows the result that was applied last.
 */
export function ComboboxFilter({ label }: { label: string }) {
  const [applied, setApplied] = useState<Key[]>(['finance']);
  return (
    <div className="medo-stack medo-gap-inline" style={FIELD}>
      <Combobox<(typeof TEAMS)[number], 'multiple'>
        label={label}
        selectionMode="multiple"
        overlay="sheet"
        commit="onClose"
        defaultValue={['finance']}
        defaultItems={TEAMS}
        onApply={setApplied}
        resultLabel={(keys) => `Show ${filesOf(keys)} files`}
      >
        {(team) => <Option id={team.id}>{team.name}</Option>}
      </Combobox>
      <p className="medo-text-body-sm medo-text-secondary" role="status">
        {filesOf(applied)} files
      </p>
    </div>
  );
}
