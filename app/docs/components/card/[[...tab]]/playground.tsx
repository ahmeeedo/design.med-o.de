/**
 * The Card on its docs page: the Playground stage. A card takes its media and its footer as elements and needs a
 * width, so the composition lives here on the client. The Playground passes the control values by name (`variant`,
 * `density`, `media`, `layout`, `footer`, `href`); `image`, `buttons` and `link` stand for the element or the target.
 */
'use client';

import { Button, ButtonGroup } from '@med-o/ui/button';
import { Card, type CardProps } from '@med-o/ui/card';
import { Image } from '@med-o/ui/image';

/** One survey of a project: its photo, when it changed, a summary and, in the footer, what to do with it. */
export function CardPlayground({
  variant = 'outlined',
  density = 'standard',
  media = 'none',
  layout = 'vertical',
  footer = 'none',
  href = 'none',
}: Pick<CardProps, 'variant' | 'density' | 'layout'> & {
  media?: 'none' | 'image';
  footer?: 'none' | 'buttons';
  href?: 'none' | 'link';
}) {
  // As wide as a card in a grid; with the media on the left, as wide as a row in a list. Narrower when the stage is.
  const width = layout === 'horizontal' && media === 'image' ? 'var(--medo-size-width-4xl)' : 'var(--medo-size-width-xl)';
  return (
    <Card
      variant={variant}
      density={density}
      layout={layout}
      // The stage sits below the "Playground" heading of the page, an h2.
      headingLevel={3}
      title="Hillside site survey"
      subtitle="Updated 2 hours ago"
      // Decorative: the title names the survey.
      media={media === 'image' ? <Image src="/examples/landscape-day.jpg" alt="" ratio="16:9" radius="none" /> : undefined}
      footer={
        footer === 'buttons' ? (
          <ButtonGroup context="footer">
            <Button variant="secondary" size="sm">
              Share
            </Button>
            <Button size="sm">Add photos</Button>
          </ButtonGroup>
        ) : undefined
      }
      href={href === 'link' ? '#' : undefined}
      style={{ flex: `0 1 ${width}`, minInlineSize: 0 }}
    >
      Photos, measurements and notes from the visit on March 12.
    </Card>
  );
}
