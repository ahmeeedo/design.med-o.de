/**
 * The Card on its docs page: the examples of the MDX. A card fills its column, so every example gets the width of a
 * card in a grid here and gets narrower with its frame. Media, header actions and footer are elements, so the
 * compositions that use them live here on the client. Every link card and every button has its own name, so no two
 * controls on the page are called the same.
 */
'use client';

import type { ReactNode } from 'react';
import { Ellipsis } from 'lucide-react';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Card, type CardProps } from '@med-o/ui/card';
import { IconButton } from '@med-o/ui/icon-button';
import { Image } from '@med-o/ui/image';

/** As wide as a card in a grid, and narrower when the example frame is. */
const CARD = { flex: '0 1 var(--medo-size-width-xl)', minInlineSize: 0 } as const;
/** As wide as a row in a list. */
const ROW = {
  flex: '0 1 var(--medo-size-width-4xl)',
  minInlineSize: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--medo-layout-gap-items)',
} as const;
/** A white area, as a page or a panel is: a filled card has the color of the example frame. */
const PANEL = {
  flex: '0 1 var(--medo-size-width-xl)',
  minInlineSize: 0,
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-lg)',
  background: 'var(--medo-color-surface-default)',
} as const;

/**
 * The photos in public/examples/. Decorative here: the card title names the topic. Two small files that every example
 * shares, so they load with the page and no example shows an empty media area.
 */
const photo = (name: 'day' | 'night') => <Image src={`/examples/landscape-${name}.jpg`} alt="" ratio="16:9" radius="none" loading="eager" />;

/** One card from plain text: a photo by name, and `onPanel` for a card that needs a white area around it. */
export function CardExample({
  photo: name,
  onPanel,
  children,
  ...card
}: Omit<CardProps, 'media' | 'headerActions' | 'footer' | 'style' | 'className'> & {
  photo?: 'day' | 'night';
  onPanel?: boolean;
  children?: ReactNode;
}) {
  const media = name ? photo(name) : undefined;
  if (onPanel) {
    return (
      <div style={PANEL}>
        <Card {...card} media={media}>
          {children}
        </Card>
      </div>
    );
  }
  return (
    <Card {...card} media={media} style={CARD}>
      {children}
    </Card>
  );
}

/** Every part at once: media, title, subtitle, a header action, body and footer. */
export function CardAnatomy() {
  return (
    <Card
      headingLevel={4}
      title="Riverside bridge inspection"
      subtitle="Updated 2 hours ago"
      media={photo('day')}
      headerActions={<IconButton variant="ghost" size="sm" icon={<Ellipsis />} aria-label="More actions for Riverside bridge inspection" />}
      footer={
        <ButtonGroup context="footer">
          <Button variant="secondary" size="sm">
            Export
          </Button>
          <Button size="sm">Open inspection</Button>
        </ButtonGroup>
      }
      style={CARD}
    >
      Photos, measurements and notes from the visit on March 12.
    </Card>
  );
}

/** A task that is finished in the card: two buttons in the footer, the main one last. */
export function CardActions() {
  return (
    <Card
      title="Review survey draft"
      subtitle="Waiting for you"
      footer={
        <ButtonGroup context="footer">
          <Button variant="secondary" size="sm">
            Comment
          </Button>
          <Button size="sm">Approve</Button>
        </ButtonGroup>
      }
      style={CARD}
    >
      Check the measurements before the report goes to the client.
    </Card>
  );
}

/** Teasers below each other, media on the left: two link cards, the second one compact. */
export function CardList() {
  return (
    <div style={ROW}>
      <Card layout="horizontal" headingLevel={4} href="#" media={photo('day')} title="North slope" subtitle="Survey · 24 photos">
        Soil samples along the access road.
      </Card>
      <Card layout="horizontal" density="compact" headingLevel={4} href="#" media={photo('night')} title="Lighting check" subtitle="Field note · 4 min read">
        What the new lamps change after dark.
      </Card>
    </div>
  );
}
