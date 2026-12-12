/**
 * Image & Media on its docs page: the examples of the MDX. An image fills its container, so every example sets a
 * width from a token; a badge is an element and an embed keeps state – client code. The files come from public/.
 * The embed loads a page written into its own address, so the examples send nothing to another host. Every link,
 * region and button has its own name, so no two on the page are called the same.
 */
'use client';

import { Badge } from '@med-o/ui/badge';
import { EmbedConsent } from '@med-o/ui/embed-consent';
import { Figure, Image, type ImageProps } from '@med-o/ui/image';

/** The files of the examples with their pixel sizes, so `original` reserves the right space too. */
const FILES = {
  day: { src: '/examples/landscape-day.jpg', width: 800, height: 534 },
  night: { src: '/examples/landscape-night.jpg', width: 800, height: 534 },
  card: { src: '/og.png', width: 1200, height: 630 },
} as const;

/** Fills the example frame, as an image fills its column. */
const FILL = { flex: 'auto' } as const;
/** As wide as a tile in a grid, and narrower when the example frame is. */
const TILE = { flexBasis: 'var(--medo-size-width-md)' } as const;
/** As wide as a content column, and narrower when the example frame is. */
const COLUMN = { flexBasis: 'var(--medo-size-width-5xl)' } as const;
/** A panel on the default surface: the frame of an image and the example frame share the subtle surface. */
const PANEL = {
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-lg)',
  background: 'var(--medo-color-surface-default)',
} as const;

/** What the embed shows after the click: a page in the address itself, in the colors of the system. */
const EMBEDDED = `data:text/html,${encodeURIComponent(
  '<!doctype html><html lang="en"><title>Embedded content</title><body style="margin:0;display:grid;place-items:center;height:100vh;font:1rem system-ui,sans-serif;color-scheme:light dark">Embedded content loads here</body></html>',
)}`;

/** One image from plain text: the file by name, the overlay from a title and a meta line, the badge from its label. */
export function ImageExample({
  image,
  alt,
  ratio,
  fit,
  bordered,
  title,
  meta,
  badge,
  width,
  panel,
}: Pick<ImageProps, 'alt' | 'ratio' | 'fit' | 'bordered'> & {
  /** Without a file the image stays in its loading state. */
  image?: keyof typeof FILES;
  title?: string;
  meta?: string;
  badge?: string;
  /** `tile` keeps the example narrow; without it the image fills the frame. */
  width?: 'tile';
  /** Puts the image on the default surface, so the subtle surface of its frame shows. */
  panel?: boolean;
}) {
  return (
    <div style={{ ...(width === 'tile' ? TILE : FILL), ...(panel && PANEL) }}>
      <Image
        {...(image && FILES[image])}
        alt={alt}
        ratio={ratio}
        fit={fit}
        bordered={bordered}
        overlay={title ? { title, meta } : undefined}
        badge={badge ? <Badge size="sm">{badge}</Badge> : undefined}
      />
    </div>
  );
}

/** The typical case: a photo with a badge in a Figure, with caption and credit. */
export function MediaAnatomy() {
  return (
    <div style={COLUMN}>
      <Figure caption="The ridge trail an hour after sunrise, seen from the valley station." credit="© Lena Hartmann">
        <Image {...FILES.day} alt="Sun above green hills, a rocky ridge on the right" ratio="16:9" badge={<Badge size="sm">Tour of the month</Badge>} />
      </Figure>
    </div>
  );
}

/** A video thumbnail: the link around the image carries the name, the play button shows its states. */
export function VideoThumbnail({ label }: { label: string }) {
  return (
    <a href="#variants" aria-label={label} style={{ ...FILL, display: 'block', borderRadius: 'var(--medo-radius-md)' }}>
      <Image {...FILES.night} alt="" ratio="16:9" play="md" />
    </a>
  );
}

/** A Figure in running text: the caption adds to the alt text, the credit names the photographer. */
export function FigureExample() {
  return (
    <div style={FILL}>
      <Figure caption="The summit hut is open from June to September." credit="© Jonas Brandt">
        <Image {...FILES.night} alt="Moon above mountain ridges at night" ratio="3:2" />
      </Figure>
    </div>
  );
}

const EMBEDS = {
  video: {
    provider: 'Example Video',
    title: 'Video: Ridge trail preview',
    style: COLUMN,
    texts: undefined,
  },
  map: {
    provider: 'Example Maps',
    title: 'Map: Start of the ridge trail',
    style: FILL,
    texts: { privacy: 'Privacy policy of Example Maps' },
  },
} as const;

/** A consent placeholder on a panel. The video keeps the width of a content column, the map fills a narrow frame. */
export function EmbedExample({ type }: { type: keyof typeof EMBEDS }) {
  const { provider, title, style, texts } = EMBEDS[type];
  return (
    <div style={{ ...style, ...PANEL }}>
      <EmbedConsent type={type} provider={provider} company="Example Media Ltd" src={EMBEDDED} title={title} privacyHref="/privacy" texts={texts} />
    </div>
  );
}
