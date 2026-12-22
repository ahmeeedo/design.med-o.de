/**
 * The Accordion on its docs page: the examples of the MDX. An accordion fills its container, so every example gets a
 * width here, and the sections take icons and badges as elements – client code. Every section has its own `id` and
 * its own title, so no two headings and no two header buttons on the page are the same. The titles are headings one
 * level below the heading of the docs page they sit under (`headingLevel`).
 */
'use client';

import type { ReactNode } from 'react';
import { AlarmClock, Download, FileText, KeyRound, Languages, Plug, Users, Wallet } from 'lucide-react';
import { Accordion, AccordionItem } from '@med-o/ui/accordion';
import { Badge } from '@med-o/ui/badge';

/** As wide as a column of text, and narrower when the example frame is. */
const WIDTH = { flexBasis: 'var(--medo-size-width-3xl)' } as const;
/**
 * A spec image measures its example, so that one has a fixed width: it does not follow the frame. 400 px, so the
 * image with its lines fits the text column of a laptop (680 px) without scrolling.
 */
const SPEC = { inlineSize: 'var(--medo-size-width-2xl)' } as const;
const SPEC_NARROW = { inlineSize: 'var(--medo-size-width-xl)' } as const;
/** Questions are longer than setting names, so an FAQ gets more room. */
const WIDE = { flexBasis: 'var(--medo-size-width-4xl)' } as const;

/** Panel text in the type that goes with the size of the titles. */
function Text({ size = 'md', children }: { size?: 'md' | 'lg'; children: ReactNode }) {
  return <p className={size === 'lg' ? 'medo-text-body-md medo-text-secondary' : 'medo-text-body-sm medo-text-secondary'}>{children}</p>;
}

interface Section {
  id: string;
  title: string;
  text: string;
}

interface SectionsProps {
  sections: readonly Section[];
  size?: 'md' | 'lg';
  single?: boolean;
  /** The level below the heading the example sits under: 3 below a “##” section, 4 below a “###” one. */
  headingLevel?: 3 | 4;
}

/** Sections with a title and a short text, the first one open. */
function Sections({ sections, size, single, headingLevel = 4 }: SectionsProps) {
  return (
    <div style={size === 'lg' ? WIDE : WIDTH}>
      <Accordion size={size} headingLevel={headingLevel} allowsMultipleExpanded={!single} defaultExpandedKeys={[sections[0].id]}>
        {sections.map((section) => (
          <AccordionItem key={section.id} id={section.id} title={section.title}>
            <Text size={size}>{section.text}</Text>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

/** Every part at once: icon, title, description, badge, chevron and an open panel. */
export function AccordionAnatomy() {
  return (
    <div style={SPEC}>
      <Accordion headingLevel={4} defaultExpandedKeys={['members']}>
        <AccordionItem
          id="members"
          icon={<Users />}
          title="Members"
          description="People and their roles"
          badge={
            <Badge tone="info" size="sm">
              2 invites open
            </Badge>
          }
        >
          <Text>12 people work in this workspace. Admins invite people and change their roles.</Text>
        </AccordionItem>
        <AccordionItem id="integrations" icon={<Plug />} title="Integrations" description="Calendar, chat and accounting">
          <Text>Connect the tools your team already uses.</Text>
        </AccordionItem>
        <AccordionItem id="sign-in" icon={<KeyRound />} title="Sign-in" description="Password rules and two-factor authentication">
          <Text>Two-factor authentication is required for all members.</Text>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/**
 * For the size images: two closed sections with an icon and a one-line title, so the header has its smallest height.
 * The specimen of a spec image is inert, but its ids and titles are still unique on the page.
 */
export function AccordionSizeSpec({ size }: { size: 'md' | 'lg' }) {
  return (
    <div style={size === 'md' ? SPEC_NARROW : SPEC}>
      <Accordion size={size} headingLevel={4}>
        <AccordionItem id={`spec-${size}-language`} icon={<Languages />} title={size === 'md' ? 'Language' : 'Which languages are there?'}>
          <Text size={size}>English and German.</Text>
        </AccordionItem>
        <AccordionItem id={`spec-${size}-export`} icon={<Download />} title={size === 'md' ? 'Export' : 'Can I export my data?'}>
          <Text size={size}>As CSV or PDF.</Text>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/** For the spacing image: one open section with every part, so the lines to the panel cross nothing. */
export function AccordionSpacingSpec() {
  return (
    <div style={SPEC}>
      <Accordion headingLevel={4} defaultExpandedKeys={['spec-billing']}>
        <AccordionItem
          id="spec-billing"
          icon={<Wallet />}
          title="Billing"
          description="Plan and payment method"
          badge={
            <Badge tone="warning" size="sm">
              Card expires
            </Badge>
          }
        >
          <Text>The Team plan renews on the first day of the month.</Text>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/** FAQ titles as the questions people ask. */
export function AccordionQuestions() {
  return (
    <Sections
      headingLevel={3}
      sections={[
        { id: 'cancel', title: 'Can I cancel at any time?', text: 'Yes. Your plan runs until the end of the paid month.' },
        { id: 'change-plan', title: 'How do I change my plan?', text: 'Open Billing in your account settings and choose a plan.' },
      ]}
    />
  );
}

/** The same sections under keywords: the reader has to guess which question they answer. */
export function AccordionKeywords() {
  return (
    <Sections
      headingLevel={3}
      sections={[
        { id: 'cancellation', title: 'Cancellation', text: 'Yes. Your plan runs until the end of the paid month.' },
        { id: 'plans', title: 'Plans', text: 'Open Billing in your account settings and choose a plan.' },
      ]}
    />
  );
}

/** Size md, as in an app: icons, descriptions and a badge on the settings of one project. */
export function AccordionSettings() {
  return (
    <div style={WIDTH}>
      <Accordion headingLevel={4} defaultExpandedKeys={['budget']}>
        <AccordionItem id="details" icon={<FileText />} title="Details" description="Name, client and color">
          <Text>The name and the color show in every report of this project.</Text>
        </AccordionItem>
        <AccordionItem
          id="budget"
          icon={<Wallet />}
          title="Budget"
          description="Hours and hourly rates"
          badge={
            <Badge tone="warning" size="sm">
              80 % used
            </Badge>
          }
        >
          <Text>96 of 120 hours are booked. You get an email when the budget is used up.</Text>
        </AccordionItem>
        <AccordionItem id="reminders" icon={<AlarmClock />} title="Reminders" description="Deadlines and the weekly digest">
          <Text>The team gets a reminder 3 days before a deadline.</Text>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/** Size lg, as on a website: questions as titles, no icons. */
export function AccordionFaq() {
  return (
    <Sections
      size="lg"
      sections={[
        {
          id: 'free-plan',
          title: 'What does the free plan include?',
          text: 'Three projects, two team members and all reports. You can upgrade at any time.',
        },
        {
          id: 'data-storage',
          title: 'Where is my data stored?',
          text: 'In data centers in Germany. Your data never leaves the European Union.',
        },
        {
          id: 'discounts',
          title: 'Do you offer discounts for schools?',
          text: 'Yes. Schools and universities pay half the price on every plan.',
        },
      ]}
    />
  );
}

/** One section open at a time: the steps of an import. */
export function AccordionSteps() {
  return (
    <Sections
      single
      sections={[
        { id: 'upload-file', title: 'Upload file', text: 'Choose a CSV file with one time entry per row, up to 10 MB.' },
        { id: 'match-columns', title: 'Match columns', text: 'Tell us which column holds the date, the project and the hours.' },
        { id: 'review-import', title: 'Review and import', text: 'Check the first ten entries, then start the import.' },
      ]}
    />
  );
}

/** Seven sections: the group shows “Expand all” above them. */
export function AccordionExpandAll() {
  return (
    <Sections
      sections={[
        {
          id: 'payment-methods',
          title: 'Which payment methods do you accept?',
          text: 'Credit card and direct debit. On a yearly plan you can also pay by invoice.',
        },
        { id: 'invoice-date', title: 'When do I get my invoice?', text: 'On the first day of every month, by email to the billing contact.' },
        {
          id: 'invoice-address',
          title: 'Can I change the invoice address?',
          text: 'Yes, in Billing. The new address applies from the next invoice.',
        },
        { id: 'vat-id', title: 'How do I add a VAT ID?', text: 'Enter it in Billing. It shows on every invoice from then on.' },
        {
          id: 'failed-payment',
          title: 'What happens when a payment fails?',
          text: 'We try again after 3 days and send you an email. Your data stays safe.',
        },
        { id: 'refund', title: 'How do I get a refund?', text: 'Write to support within 14 days of the payment.' },
        { id: 'yearly', title: 'Can I pay yearly?', text: 'Yes. A yearly plan costs ten months instead of twelve.' },
      ]}
    />
  );
}

/** A section that can’t be opened, with the reason in its description. */
export function AccordionDisabled() {
  return (
    <div style={WIDTH}>
      <Accordion headingLevel={4}>
        <AccordionItem id="data-export" icon={<Download />} title="Data export" description="CSV and PDF">
          <Text>Export all time entries of a year as one file.</Text>
        </AccordionItem>
        <AccordionItem id="single-sign-on" icon={<KeyRound />} title="Single sign-on" description="Available on the Enterprise plan" isDisabled>
          <Text>Not available on your plan.</Text>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
