/**
 * The examples of the Choice Card page's MDX. A card needs its group, an icon is an element and a state of a group
 * is a prop of the group, so the compositions live here on the client.
 */
'use client';

import { Building2, User, Users } from 'lucide-react';
import { Badge } from '@med-o/ui/badge';
import { CheckboxGroup } from '@med-o/ui/checkbox';
import { ChoiceCard } from '@med-o/ui/choice-card';
import { RadioGroup } from '@med-o/ui/radio';

/** A group as wide as a form column, so the cards look as they do in a product. */
const column = { inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' } as const;

/** One of several: the delivery of an order. */
export function ChoiceDelivery() {
  return (
    <div style={column}>
      <RadioGroup label="Delivery" defaultValue="express">
        <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free">
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" description="Arrives tomorrow before noon." trailing="€4.90">
          Express
        </ChoiceCard>
        <ChoiceCard value="pickup" description="Ready in two hours at the store." trailing="Free">
          Pick up
        </ChoiceCard>
      </RadioGroup>
    </div>
  );
}

/** Several of several: what to add to an order. */
export function ChoiceAddOns() {
  return (
    <div style={column}>
      <CheckboxGroup label="Add to your order" defaultValue={['wrap']}>
        <ChoiceCard value="wrap" description="Paper and a card with your text." trailing="€2.50">
          Gift wrap
        </ChoiceCard>
        <ChoiceCard value="insurance" description="Covers loss and damage on the way." trailing="€1.90">
          Insurance
        </ChoiceCard>
      </CheckboxGroup>
    </div>
  );
}

/** Cards with an icon and one Badge. */
export function ChoicePlans() {
  return (
    <div style={column}>
      <RadioGroup label="Plan" defaultValue="team">
        <ChoiceCard value="solo" icon={<User />} description="For one person." trailing="€9">
          Solo
        </ChoiceCard>
        <ChoiceCard value="team" icon={<Users />} badge={<Badge size="sm">Popular</Badge>} description="For up to 20 people." trailing="€29">
          Team
        </ChoiceCard>
        <ChoiceCard value="company" icon={<Building2 />} description="For everyone, with single sign-on." trailing="€99">
          Company
        </ChoiceCard>
      </RadioGroup>
    </div>
  );
}

/** Two cards in a row. */
export function ChoiceRow() {
  return (
    <RadioGroup label="Account" defaultValue="private" orientation="horizontal">
      <ChoiceCard value="private" description="For you and your household.">
        Private
      </ChoiceCard>
      <ChoiceCard value="company" description="With an invoice and a VAT number.">
        Company
      </ChoiceCard>
    </RadioGroup>
  );
}

/** No control: the label of the group says that one is chosen. */
export function ChoicePlain() {
  return (
    <RadioGroup label="Choose one way to pay" defaultValue="card" orientation="horizontal">
      <ChoiceCard value="card" description="Visa, Mastercard, Amex." showControl={false}>
        Card
      </ChoiceCard>
      <ChoiceCard value="invoice" description="Pay within 14 days." showControl={false}>
        Invoice
      </ChoiceCard>
      <ChoiceCard value="debit" description="From your bank account." showControl={false}>
        Direct debit
      </ChoiceCard>
    </RadioGroup>
  );
}

/** The wrong way: cards of one group that are built differently. */
export function ChoiceUneven() {
  return (
    <div style={column}>
      <RadioGroup label="Delivery" defaultValue="standard">
        <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free">
          Standard
        </ChoiceCard>
        <ChoiceCard value="express">Express</ChoiceCard>
        <ChoiceCard value="pickup" trailing="Free">
          Pick up
        </ChoiceCard>
      </RadioGroup>
    </div>
  );
}

/** One card for the states. The states of a group are props of the group. */
export function ChoiceState({ isSelected, isDisabled, isInvalid }: { isSelected?: boolean; isDisabled?: boolean; isInvalid?: boolean }) {
  return (
    <div style={{ inlineSize: '100%' }}>
      <RadioGroup aria-label="Delivery" defaultValue={isSelected ? 'express' : undefined} isDisabled={isDisabled} isInvalid={isInvalid} errorMessage={isInvalid ? 'Choose a delivery.' : undefined}>
        <ChoiceCard value="express" description="Arrives tomorrow." trailing="€4.90">
          Express
        </ChoiceCard>
      </RadioGroup>
    </div>
  );
}
