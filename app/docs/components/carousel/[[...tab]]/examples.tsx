/**
 * The Carousel on its docs page: the examples of the MDX, all from one music app with
 * invented albums. Every carousel on the page has its own title or label, so no two regions
 * are called the same. Autoplay never starts with the page: its example has a button that turns it on.
 */
'use client';

import { useState } from 'react';
import { Button } from '@med-o/ui/button';
import { Card } from '@med-o/ui/card';
import { Carousel, type CarouselProps } from '@med-o/ui/carousel';
import { Image } from '@med-o/ui/image';
import { Stack } from '@med-o/ui/layout';

/** Invented albums. The covers are drawn for them by scripts/example-pictures.mjs. */
export const ALBUMS = [
  { title: 'Slow Tide', artist: 'Nora Vale', cover: 'slow-tide' },
  { title: 'Paper Moons', artist: 'The Lanterns', cover: 'paper-moons' },
  { title: 'North Avenue', artist: 'Milo Hart', cover: 'north-avenue' },
  { title: 'Small Rooms', artist: 'Quiet Company', cover: 'small-rooms' },
  { title: 'Glass River', artist: 'Ada Lindt', cover: 'glass-river' },
  { title: 'Half Awake', artist: 'Sunday Static', cover: 'half-awake' },
  { title: 'First Snow', artist: 'Jonas Bauer Trio', cover: 'first-snow' },
  { title: 'Upstairs', artist: 'Mia & Tom', cover: 'upstairs' },
  { title: 'Garden Tapes', artist: 'Nora Vale', cover: 'garden-tapes' },
] as const;

const PLAYLISTS = [
  ['Focus at work', '42 songs, 2 h 31 min', 'Calm instrumentals for long sessions.'],
  ['Morning run', '28 songs, 1 h 36 min', 'Fast tracks that keep your pace.'],
  ['Late-night drive', '35 songs, 2 h 8 min', 'Slow R&B for the way home.'],
  ['Weekend mix', '30 songs, 1 h 52 min', 'New songs from the artists you play most.'],
  ['Throwbacks', '50 songs, 3 h 12 min', 'Your favorites from five years ago.'],
] as const;

const cover = (name: string) => `/example-pictures/${name}.svg`;

/** A row fills its frame; a single slide gets the width of a large card, so a square cover stays in view. */
export const ROW = { flex: 'auto', minInlineSize: 0 } as const;
export const SINGLE = { flex: '0 1 var(--medo-size-width-xl)', minInlineSize: 0 } as const;
/** The stage takes the width it gets. */
const PANEL = { inlineSize: '100%' } as const;

/** One album: the cover and, below it, title and artist. The title names the album, so the cover is decorative. */
function AlbumTile({ title, artist, name }: { title: string; artist: string; name: string }) {
  return (
    <Stack gap="inline">
      <Image src={cover(name)} alt="" ratio="1:1" loading="eager" />
      <div>
        <p className="medo-text-label-md">{title}</p>
        <p className="medo-text-body-sm medo-text-secondary">{artist}</p>
      </div>
    </Stack>
  );
}

/** The albums as tiles, for a row. */
export const albumTiles = () => ALBUMS.map((album) => <AlbumTile key={album.cover} title={album.title} artist={album.artist} name={album.cover} />);

/** The albums with their names on the cover, for the large style: it sets the format of the pictures itself. */
export const albumPictures = (count: number = ALBUMS.length) =>
  ALBUMS.slice(0, count).map((album) => (
    <Image key={album.cover} src={cover(album.cover)} alt="" ratio="1:1" loading="eager" overlay={{ title: album.title, meta: album.artist }} />
  ));

/** The covers alone, for single slides. Each one says which album it is. */
export const albumCovers = (count: number = ALBUMS.length) =>
  ALBUMS.slice(0, count).map((album) => (
    <Image key={album.cover} src={cover(album.cover)} alt={`Cover of ${album.title} by ${album.artist}`} ratio="1:1" loading="eager" />
  ));

type Shared = Pick<CarouselProps, 'variant' | 'itemSize' | 'headingLevel'>;

/** A row of album tiles with a title and, if given, a View all link. */
export function CarouselAlbums({ title, viewAll, ...props }: Shared & { title: string; viewAll?: string }) {
  return (
    <Carousel title={title} viewAll={viewAll ? { href: '#', label: viewAll } : undefined} style={ROW} {...props}>
      {props.variant === 'aesthetic' ? albumPictures() : albumTiles()}
    </Carousel>
  );
}

/** The large style for one slide at a time: a stage over the whole width. */
export function CarouselStage({ label }: { label: string }) {
  return (
    <Carousel aria-label={label} layout="single" variant="aesthetic" style={ROW}>
      {albumPictures(5)}
    </Carousel>
  );
}

/** A row of Cards: playlists with their length and one line of text. */
export function CarouselPlaylists({ title, ...props }: Shared & { title: string }) {
  return (
    <Carousel title={title} style={ROW} {...props}>
      {PLAYLISTS.map(([name, length, text]) => (
        <Card key={name} title={name} subtitle={length} headingLevel={5} density="compact">
          {text}
        </Card>
      ))}
    </Carousel>
  );
}

/** Single slides of covers, named by `label`: dots up to 7 slides, a counter above. */
export function CarouselCovers({ label, count, variant }: { label: string; count?: number; variant?: CarouselProps['variant'] }) {
  return (
    <Carousel aria-label={label} layout="single" variant={variant} style={SINGLE}>
      {albumCovers(count)}
    </Carousel>
  );
}

/**
 * A hero that moves on by itself – after the button turns it on, never with the page. A new key starts it from the
 * first slide each time. With reduced motion the slides wait for the carousel's own Play, then change without animation.
 */
export function CarouselAutoplay() {
  const [on, setOn] = useState(false);
  return (
    <Stack gap="content" align="center" style={{ flex: 'auto', minInlineSize: 0 }}>
      <div style={PANEL}>
        <Carousel key={String(on)} aria-label="Albums of the week" layout="single" variant="aesthetic" autoplay={on}>
          {albumPictures(4)}
        </Carousel>
      </div>
      <Button variant="secondary" size="sm" onPress={() => setOn(!on)}>
        {on ? 'Stop autoplay' : 'Start autoplay'}
      </Button>
    </Stack>
  );
}

/** A row at a fixed width, as a picture for the anatomy and the measures. */
export function CarouselSpec({ narrow }: { narrow?: boolean }) {
  return (
    <div style={{ inlineSize: `var(--medo-size-width-${narrow ? '2xl' : '4xl'})` }}>
      <CarouselAlbums title="Recently played" viewAll="View all" itemSize="sm" headingLevel={5} />
    </div>
  );
}
