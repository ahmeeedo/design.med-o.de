/**
 * The examples of the Tag page. Removing a tag needs a handler and state, a dynamic group a render function and an
 * icon is an element passed as a prop, so the compositions live here on the client. Every group has its own label,
 * because all of them are on one page.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { User } from 'lucide-react';
import { Tag, TagGroup } from '@med-o/ui/tag';

interface Item {
  id: string;
  name: string;
}

/** A group of removable values that holds its own list. */
function Removable({ label, description, initial, icon, empty }: { label: string; description?: string; initial: Item[]; icon?: ReactNode; empty?: string }) {
  const [items, setItems] = useState(initial);
  return (
    <TagGroup
      label={label}
      description={description}
      items={items}
      onRemove={(keys) => setItems((list) => list.filter((item) => !keys.has(item.id)))}
      renderEmptyState={empty ? () => <span className="medo-text-body-sm medo-text-secondary">{empty}</span> : undefined}
    >
      {(item) => <Tag icon={icon}>{item.name}</Tag>}
    </TagGroup>
  );
}

/** The parts at a glance: group label, tags with icon, label and remove button, and the description below. */
export function TagAnatomy() {
  return (
    <Removable
      label="Shared with"
      description="These people can open and comment on the file."
      icon={<User />}
      initial={[
        { id: 'anna', name: 'Anna Weber' },
        { id: 'ben', name: 'Ben Lorenz' },
        { id: 'carla', name: 'Carla Winter' },
      ]}
    />
  );
}

/** Do: the label names the value. */
export function TagNamesValue() {
  return (
    <TagGroup label="Show file types" selectionMode="multiple" defaultSelectedKeys={['invoices']}>
      <Tag id="invoices">Invoices</Tag>
      <Tag id="contracts">Contracts</Tag>
    </TagGroup>
  );
}

/** Don't: a verb makes the tag read like a button. */
export function TagNamesAction() {
  return (
    <TagGroup label="File types to show" selectionMode="multiple" defaultSelectedKeys={['invoices']}>
      <Tag id="invoices">Show invoices</Tag>
      <Tag id="contracts">Show contracts</Tag>
    </TagGroup>
  );
}

/** Chosen values: the x removes one. */
export function TagRemovable() {
  return (
    <Removable
      label="Labels"
      initial={[
        { id: 'budget', name: 'Budget' },
        { id: 'planning', name: 'Planning' },
        { id: 'draft', name: 'Draft' },
      ]}
    />
  );
}

/** Filters that combine: any number can be on. */
export function TagFilterMultiple() {
  return (
    <TagGroup label="Filter by status" selectionMode="multiple" defaultSelectedKeys={['open', 'overdue']}>
      <Tag id="open">Open</Tag>
      <Tag id="paid">Paid</Tag>
      <Tag id="overdue">Overdue</Tag>
    </TagGroup>
  );
}

/** Filters that exclude each other: one at most is on. */
export function TagFilterSingle() {
  return (
    <TagGroup label="Filter by period" selectionMode="single" defaultSelectedKeys={['month']}>
      <Tag id="week">This week</Tag>
      <Tag id="month">This month</Tag>
      <Tag id="year">This year</Tag>
    </TagGroup>
  );
}

/** A leading icon says what kind of value the tags hold. */
export function TagIcons() {
  return (
    <Removable
      label="Reviewers"
      icon={<User />}
      initial={[
        { id: 'dana', name: 'Dana Kim' },
        { id: 'paul', name: 'Paul Berg' },
      ]}
    />
  );
}

/** A label over 200 px is cut; the tooltip shows all of it on hover and focus. */
export function TagLongLabel() {
  return (
    <Removable label="Attachments" initial={[{ id: 'minutes', name: 'Minutes of the supervisory board meeting in September 2026.pdf' }]} />
  );
}

/** A tag that cannot be removed next to one that can. */
export function TagDisabled() {
  return (
    <TagGroup label="Owners" onRemove={() => {}} disabledKeys={['workspace']}>
      <Tag id="workspace" icon={<User />}>
        Finance team
      </Tag>
      <Tag id="frieda" icon={<User />}>
        Frieda Holm
      </Tag>
    </TagGroup>
  );
}

/** Remove the last tag to see the text of the empty state. */
export function TagEmpty() {
  return <Removable label="Topics" empty="No topics" initial={[{ id: 'onboarding', name: 'Onboarding' }]} />;
}

/** One tag, for the states. */
export function TagState({ isSelected, isDisabled }: { isSelected?: boolean; isDisabled?: boolean }) {
  return (
    <TagGroup aria-label="State example" selectionMode="multiple" defaultSelectedKeys={isSelected ? ['open'] : []} disabledKeys={isDisabled ? ['open'] : []}>
      <Tag id="open">Open</Tag>
    </TagGroup>
  );
}

/** Both sizes below each other, for the measures. */
export function TagSizes() {
  return (
    <div className="medo-stack medo-gap-content">
      <TagGroup aria-label="Small example" size="sm" onRemove={() => {}}>
        <Tag id="budget">Budget</Tag>
        <Tag id="draft">Draft</Tag>
      </TagGroup>
      <TagGroup aria-label="Medium example" onRemove={() => {}}>
        <Tag id="budget">Budget</Tag>
        <Tag id="draft">Draft</Tag>
      </TagGroup>
    </div>
  );
}
