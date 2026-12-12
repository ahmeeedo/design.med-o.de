/**
 * The examples of the Icon Button page. The icon is an element passed as a prop, so the MDX names it (`icon="edit"`)
 * and this client file maps the name to a lucide icon. The media examples put the button on a photo, as it is used on
 * images and video. Every example takes its own label, because a name is unique on the page.
 */
'use client';

import type { CSSProperties, ReactNode } from 'react';
import { Download, ExternalLink, Link2, Maximize2, Pencil, Plus, SkipBack, SkipForward, Trash2, X, Zap } from 'lucide-react';
import { IconButton, type IconButtonProps } from '@med-o/ui/icon-button';

const ICONS = {
  add: <Plus />,
  automation: <Zap />,
  close: <X />,
  delete: <Trash2 />,
  download: <Download />,
  edit: <Pencil />,
  external: <ExternalLink />,
  link: <Link2 />,
} satisfies Record<string, ReactNode>;

/** One Icon Button with its icon by name: `<IconAction icon="edit" label="Rename Q3-Report.pdf" />`. */
export function IconAction({
  icon = 'edit',
  label = 'Edit',
  ...props
}: { icon?: keyof typeof ICONS; label?: string } & Partial<Omit<IconButtonProps, 'icon' | 'aria-label'>>) {
  return <IconButton {...props} icon={ICONS[icon]} aria-label={label} />;
}

/**
 * A photo as the ground of the media examples: tokens for space and radius, the file from public/examples/. With
 * `gradient` the buttons sit at the bottom, on the dark end of the gradient, like the controls of a video.
 */
const photo = (file: string, gradient = false): CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--medo-layout-gap-inline)',
  padding: gradient ? 'var(--medo-space-12) var(--medo-space-6) var(--medo-space-2)' : 'var(--medo-space-6)',
  borderRadius: 'var(--medo-radius-md)',
  background: `${gradient ? 'linear-gradient(transparent, var(--medo-color-overlay-media)), ' : ''}center / cover url("/examples/${file}.jpg")`,
});

/** `media` on a busy photo: the dark circle keeps the icon readable. All three sizes; sm is 28 px. */
export function MediaPhoto() {
  return (
    <div style={photo('landscape-day')}>
      <IconButton variant="media" size="sm" icon={<X />} aria-label="Remove photo" />
      <IconButton variant="media" icon={<Download />} aria-label="Download photo" />
      <IconButton variant="media" size="lg" icon={<Maximize2 />} aria-label="Show photo in full screen" />
    </div>
  );
}

/** `media-ghost` on the gradient bar of a video: no fill, the gradient carries the contrast. */
export function MediaBar() {
  return (
    <div style={photo('landscape-night', true)}>
      <IconButton variant="media-ghost" icon={<SkipBack />} aria-label="Previous video" />
      <IconButton variant="media-ghost" icon={<SkipForward />} aria-label="Next video" />
      <IconButton variant="media-ghost" icon={<Maximize2 />} aria-label="Show video in full screen" />
    </div>
  );
}
