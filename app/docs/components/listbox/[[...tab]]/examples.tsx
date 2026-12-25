/**
 * The examples of the Listbox page. Options take their icon as an element and the empty state is a render function,
 * so the compositions live here on the client. A Listbox has no surface of its own: every example sits in a panel
 * that looks like the popover of a Select. All lists are on one page, so each one gets its name from the MDX (`label`).
 */
'use client';

import type { ReactNode } from 'react';
import { Folder, Globe, Lock, Users } from 'lucide-react';
import { ListBox, ListBoxMessage, ListBoxSection, Option, type ListBoxSize } from '@med-o/ui/list-box';

interface ExampleProps {
  /** The accessible name of the list. Unique on the page. */
  label: string;
  size?: ListBoxSize;
}

/**
 * The surface around a list: surface-raised with a border and a shadow, like the popover of Select and Combobox.
 * It fills the example frame up to 280 px, so it also fits the narrow frame of a variant row.
 */
export function ListPanel({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        flex: 'auto',
        maxInlineSize: 'var(--medo-size-width-lg)',
        border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
        borderRadius: 'var(--medo-radius-md)',
        backgroundColor: 'var(--medo-color-surface-raised)',
        boxShadow: 'var(--medo-shadow-elevation-2)',
      }}
    >
      {children}
    </div>
  );
}

/** Every part at once: two groups with headers, icons, one description and the check of the selected folder. */
export function ListBoxFolders({ label, size }: ExampleProps) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="single" defaultSelectedKeys={['reports']}>
        <ListBoxSection id="recent" title="Recent">
          <Option id="reports" icon={<Folder />}>
            Reports
          </Option>
          <Option id="invoices" icon={<Folder />} description="Shared with Finance">
            Invoices 2026
          </Option>
        </ListBoxSection>
        <ListBoxSection id="all" title="All folders">
          <Option id="contracts" icon={<Folder />}>
            Contracts
          </Option>
          <Option id="archive" icon={<Folder />}>
            Archive
          </Option>
        </ListBoxSection>
      </ListBox>
    </ListPanel>
  );
}

/** Similar options told apart by a description – or, with `long`, by one long label each (the don't). */
export function ListBoxRoles({ label, size, long = false }: ExampleProps & { long?: boolean }) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="single" defaultSelectedKeys={['editor']}>
        {long ? (
          <>
            <Option id="viewer">Viewer who opens and downloads files</Option>
            <Option id="editor">Editor who uploads, renames and deletes files</Option>
            <Option id="admin">Admin who manages members and billing</Option>
          </>
        ) : (
          <>
            <Option id="viewer" description="Opens and downloads files">
              Viewer
            </Option>
            <Option id="editor" description="Uploads, renames and deletes files">
              Editor
            </Option>
            <Option id="admin" description="Manages members and billing">
              Admin
            </Option>
          </>
        )}
      </ListBox>
    </ListPanel>
  );
}

/** Single selection: one value, a check at the end of the selected option. */
export function ListBoxStatus({ label, size }: ExampleProps) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="single" defaultSelectedKeys={['review']}>
        <Option id="draft">Draft</Option>
        <Option id="review">In review</Option>
        <Option id="approved">Approved</Option>
        <Option id="archived">Archived</Option>
      </ListBox>
    </ListPanel>
  );
}

/** Multiple selection: a checkbox at the start of every option. */
export function ListBoxFileTypes({ label, size }: ExampleProps) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="multiple" defaultSelectedKeys={['documents', 'spreadsheets']}>
        <Option id="documents">Documents</Option>
        <Option id="spreadsheets">Spreadsheets</Option>
        <Option id="images">Images</Option>
        <Option id="presentations">Presentations</Option>
      </ListBox>
    </ListPanel>
  );
}

/** An icon before every label, for options that differ in kind. */
export function ListBoxAccess({ label, size }: ExampleProps) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="single" defaultSelectedKeys={['team']}>
        <Option id="me" icon={<Lock />}>
          Only me
        </Option>
        <Option id="team" icon={<Users />}>
          My team
        </Option>
        <Option id="link" icon={<Globe />}>
          Everyone with the link
        </Option>
      </ListBox>
    </ListPanel>
  );
}

/** Two groups, each with a header; the line between them appears on its own. */
export function ListBoxRegions({ label, size }: ExampleProps) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="single" defaultSelectedKeys={['frankfurt']}>
        <ListBoxSection id="europe" title="Europe">
          <Option id="frankfurt">Frankfurt</Option>
          <Option id="zurich">Zurich</Option>
        </ListBoxSection>
        <ListBoxSection id="america" title="North America">
          <Option id="montreal">Montreal</Option>
          <Option id="virginia">Virginia</Option>
        </ListBoxSection>
      </ListBox>
    </ListPanel>
  );
}

/** A disabled option that says in its description why it is not available. */
export function ListBoxFormats({ label, size }: ExampleProps) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} selectionMode="single" defaultSelectedKeys={['excel']}>
        <Option id="excel">Excel</Option>
        <Option id="csv">CSV</Option>
        <Option id="pdf" isDisabled description="Not available for spreadsheets">
          PDF
        </Option>
      </ListBox>
    </ListPanel>
  );
}

/** A list without options: the message row says why it is empty or, with `loading`, that the options load. */
export function ListBoxNotice({ label, size, loading = false, children }: ExampleProps & { loading?: boolean; children: ReactNode }) {
  return (
    <ListPanel>
      <ListBox aria-label={label} size={size} renderEmptyState={() => <ListBoxMessage loading={loading}>{children}</ListBoxMessage>}>
        {[]}
      </ListBox>
    </ListPanel>
  );
}

/** The width of the images: they are measured, so the list does not follow the frame. */
export function ListBoxSpec({ children }: { children: ReactNode }) {
  return <div style={{ inlineSize: 'var(--medo-size-width-lg)' }}>{children}</div>;
}

/** One option without a surface, for the states. */
export function ListBoxOption({ isDisabled = false, isSelected = false }: { isDisabled?: boolean; isSelected?: boolean }) {
  return (
    <ListBox aria-label="Document status" selectionMode="single" defaultSelectedKeys={isSelected ? ['draft'] : []}>
      <Option id="draft" isDisabled={isDisabled}>
        Draft
      </Option>
    </ListBox>
  );
}
