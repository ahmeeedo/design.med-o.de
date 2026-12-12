/**
 * The examples of the Select page. A Select takes its leading icon as an element and reports its value to a handler,
 * and every field needs a width – so the compositions live here on the client. All of them come from one product, an
 * invoicing app, and every field has its own name, because all of them are on one page.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { ArrowUpDown, Globe } from 'lucide-react';
import { ListBoxSection, Option } from '@med-o/ui/list-box';
import { Select } from '@med-o/ui/select';

/** The example frame centers its content, so a field would shrink to its text: a form column of 320 px gives it a width. */
const COLUMN = { flexBasis: 'var(--medo-size-width-xl)' } as const;
/**
 * The full width of the frame, for the narrow frames of the variants. The minimum width lets a field with tags
 * shrink to the frame; without it the tags set the width.
 */
const FILL = { flex: 'auto', minInlineSize: 'var(--medo-space-0)' } as const;
/**
 * A panel on surface/default, as in a product: the example frame has the color of a read-only field and nearly that
 * of a disabled one, and would hide them.
 */
const PANEL = {
  flex: 'auto',
  minInlineSize: 'var(--medo-space-0)',
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-md)',
  backgroundColor: 'var(--medo-color-surface-default)',
} as const;

const COUNTRIES = [
  { id: 'de', name: 'Germany' },
  { id: 'at', name: 'Austria' },
  { id: 'ch', name: 'Switzerland' },
  { id: 'nl', name: 'Netherlands' },
  { id: 'fr', name: 'France' },
  { id: 'it', name: 'Italy' },
];

function Frame({ style = FILL, children }: { style?: typeof COLUMN | typeof FILL | typeof PANEL; children: ReactNode }) {
  return <div style={style}>{children}</div>;
}

/** Every part at once: label, leading icon, value, clear button, chevron and description. */
export function SelectAnatomy() {
  return (
    <Frame style={COLUMN}>
      <Select label="Billing country" description="Decides the tax rate on your invoices." leadingIcon={<Globe />} clearable defaultValue="de" items={COUNTRIES}>
        {(country) => <Option id={country.id}>{country.name}</Option>}
      </Select>
    </Frame>
  );
}

/** The same field under two labels, for the do and don’t pair. */
export function SelectLanguage({ label }: { label: string }) {
  return (
    <Frame>
      <Select label={label}>
        <Option id="en">English</Option>
        <Option id="de">German</Option>
        <Option id="fr">French</Option>
        <Option id="it">Italian</Option>
        <Option id="es">Spanish</Option>
        <Option id="pl">Polish</Option>
      </Select>
    </Frame>
  );
}

/** One value from a short list, ordered by how often it is used. */
export function SelectSingle() {
  return (
    <Frame>
      <Select label="Invoice currency" defaultValue="eur">
        <Option id="eur">Euro</Option>
        <Option id="usd">US dollar</Option>
        <Option id="gbp">British pound</Option>
        <Option id="chf">Swiss franc</Option>
        <Option id="cad">Canadian dollar</Option>
        <Option id="jpy">Japanese yen</Option>
      </Select>
    </Frame>
  );
}

/**
 * Several values as tags. It starts with one: from two tags on, the field's name lists the values with commas
 * (“Card, Invoice”) while the tags show them without, and axe reports the difference (label-content-name-mismatch).
 */
export function SelectMultiple() {
  return (
    <Frame>
      <Select label="Payment methods" selectionMode="multiple" defaultValue={['card']}>
        <Option id="card">Card</Option>
        <Option id="transfer">Bank transfer</Option>
        <Option id="debit">Direct debit</Option>
        <Option id="invoice">Invoice</Option>
        <Option id="wallet">Digital wallet</Option>
        <Option id="cash">Cash on delivery</Option>
      </Select>
    </Frame>
  );
}

/** An optional single value: no reminder is a valid choice, so the field can be emptied again. */
export function SelectClearable() {
  return (
    <Frame>
      <Select label="Payment reminder" placeholder="No reminder" clearable defaultValue="after-7">
        <Option id="due">On the due date</Option>
        <Option id="after-3">3 days after</Option>
        <Option id="after-7">7 days after</Option>
        <Option id="after-14">14 days after</Option>
        <Option id="after-30">30 days after</Option>
      </Select>
    </Frame>
  );
}

/** Two groups with headings, options with a second line and a leading icon in the field. */
export function SelectGroups() {
  return (
    <Frame>
      <Select label="Shipping region" leadingIcon={<Globe />} defaultValue="de">
        <ListBoxSection title="Europe">
          <Option id="de">Germany</Option>
          <Option id="at" description="Prices incl. 20 % VAT">
            Austria
          </Option>
          <Option id="ch" description="Customs fees apply">
            Switzerland
          </Option>
        </ListBoxSection>
        <ListBoxSection title="Other">
          <Option id="row" description="Shipped from the Netherlands">
            Rest of the world
          </Option>
        </ListBoxSection>
      </Select>
    </Frame>
  );
}

/** Two compact settings with the label in the 64 px column next to the field. */
export function SelectLabelStart() {
  return (
    <div className="medo-stack medo-gap-content" style={FILL}>
      <Select label="Region" labelPosition="start" size="sm" leadingIcon={<Globe />} defaultValue="de" items={COUNTRIES}>
        {(country) => <Option id={country.id}>{country.name}</Option>}
      </Select>
      <Select label="Paper" labelPosition="start" size="sm" defaultValue="a4">
        <Option id="a4">A4</Option>
        <Option id="a5">A5</Option>
        <Option id="letter">Letter</Option>
        <Option id="legal">Legal</Option>
        <Option id="tabloid">Tabloid</Option>
      </Select>
    </div>
  );
}

/** A filter bar above a list of invoices: the fields have no visible label, the bar names them. */
export function SelectFilters() {
  return (
    <div className="medo-stack medo-stack--horizontal medo-stack--wrap medo-gap-inline">
      <Select aria-label="Status" placeholder="Status" size="sm" selectionMode="multiple">
        <Option id="draft">Draft</Option>
        <Option id="sent">Sent</Option>
        <Option id="paid">Paid</Option>
        <Option id="overdue">Overdue</Option>
        <Option id="canceled">Canceled</Option>
      </Select>
      <Select aria-label="Sort by" size="sm" leadingIcon={<ArrowUpDown />} defaultValue="newest">
        <Option id="newest">Newest</Option>
        <Option id="oldest">Oldest</Option>
        <Option id="amount">Amount</Option>
        <Option id="due">Due date</Option>
        <Option id="customer">Customer</Option>
      </Select>
    </div>
  );
}

/** Invoices per customer group, for the result count of the filter below. */
const GROUPS = [
  { id: 'retail', name: 'Retail', invoices: 86 },
  { id: 'wholesale', name: 'Wholesale', invoices: 41 },
  { id: 'agencies', name: 'Agencies', invoices: 23 },
  { id: 'public', name: 'Public sector', invoices: 12 },
  { id: 'nonprofit', name: 'Nonprofit', invoices: 7 },
];
const ALL = GROUPS.reduce((sum, group) => sum + group.invoices, 0);

/** The number of invoices a selection of customer groups gives; no group means all invoices. */
const invoicesFor = (ids: readonly (string | number)[]) =>
  ids.length ? GROUPS.filter((group) => ids.includes(group.id)).reduce((sum, group) => sum + group.invoices, 0) : ALL;

/**
 * A filter that applies when its list closes: `onApply` sets the line below once, not after every option. The Bottom
 * Sheet is forced, so its result button shows on every screen.
 */
export function SelectApplyOnClose() {
  const [applied, setApplied] = useState<(string | number)[]>([]);
  return (
    <div className="medo-stack medo-gap-inline" style={FILL}>
      <Select
        label="Customer group"
        placeholder="All groups"
        selectionMode="multiple"
        overlay="sheet"
        commit="onClose"
        items={GROUPS}
        onApply={setApplied}
        resultLabel={(value) => `Show ${invoicesFor(value)} invoices`}
      >
        {(group) => <Option id={group.id}>{group.name}</Option>}
      </Select>
      <p role="status" className="medo-text-body-sm medo-text-secondary">
        Showing {invoicesFor(applied)} invoices
      </p>
    </div>
  );
}

/** A required field that was sent empty: the message takes the place of the description. */
export function SelectInvalid() {
  return (
    <Frame>
      <Select label="Payment terms" description="Printed on every invoice." isRequired isInvalid errorMessage="Choose the payment terms.">
        <Option id="receipt">Due on receipt</Option>
        <Option id="7">7 days</Option>
        <Option id="14">14 days</Option>
        <Option id="30">30 days</Option>
        <Option id="60">60 days</Option>
      </Select>
    </Frame>
  );
}

/** A value that is set elsewhere: it can be read and focused, not changed. */
export function SelectReadOnly() {
  return (
    <Frame style={PANEL}>
      <Select label="Customer country" description="Taken from the billing address." isReadOnly defaultValue="at" items={COUNTRIES}>
        {(country) => <Option id={country.id}>{country.name}</Option>}
      </Select>
    </Frame>
  );
}

/** Not available, with the reason in the description. */
export function SelectDisabled() {
  return (
    <Frame style={PANEL}>
      <Select label="Shipping method" description="Digital products are not shipped." isDisabled defaultValue="standard">
        <Option id="standard">Standard</Option>
        <Option id="express">Express</Option>
        <Option id="pickup">Pick-up</Option>
        <Option id="freight">Freight</Option>
        <Option id="courier">Courier</Option>
      </Select>
    </Frame>
  );
}
