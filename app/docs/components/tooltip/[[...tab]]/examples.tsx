/**
 * The examples of the Tooltip page's MDX. A tooltip shows on hover and keyboard focus only, so the examples are
 * triggers the reader can try: an Icon Button with its built-in tooltip, a Button or an Icon Button with a Tooltip of
 * its own, a Tag with a cut label. Only the wording examples show the tooltip itself, as a picture without a trigger.
 * Icons are elements passed as props, so the MDX names them (`icon="link"`) and this client file maps the name to a
 * lucide icon. Every example takes its own label, because a name is unique on the page.
 */
'use client';

import type { ReactNode } from 'react';
import { Copy, Download, Link2, Settings } from 'lucide-react';
import { Button } from '@med-o/ui/button';
import { IconButton, type IconButtonProps } from '@med-o/ui/icon-button';
import { Tag, TagGroup } from '@med-o/ui/tag';
import { Tooltip, TooltipTrigger, type TooltipProps } from '@med-o/ui/tooltip';

const ICONS = {
  download: <Download />,
  duplicate: <Copy />,
  link: <Link2 />,
  settings: <Settings />,
} satisfies Record<string, ReactNode>;

type IconName = keyof typeof ICONS;

/**
 * An Icon Button with the tooltip it brings itself: the name, or `tooltip` when the name also holds the object.
 * `shortcut` is written as `Mod+D`; the button shows it in the tooltip in the form of the platform.
 */
export function TooltipIcon({
  icon,
  label,
  ...props
}: { icon: IconName; label: string } & Pick<IconButtonProps, 'tooltip' | 'shortcut' | 'variant'>) {
  return <IconButton {...props} icon={ICONS[icon]} aria-label={label} />;
}

/** An Icon Button with a Tooltip of its own on the given side. The button's built-in tooltip is off. */
export function TooltipPlaced({ icon, label, placement }: { icon: IconName; label: string; placement: TooltipProps['placement'] }) {
  return (
    <TooltipTrigger>
      <IconButton aria-label={label} tooltip={false} icon={ICONS[icon]} />
      <Tooltip placement={placement}>{label}</Tooltip>
    </TooltipTrigger>
  );
}

/** A Button with a label and a Tooltip that adds a detail. A long text wraps at 240 px. */
export function TooltipButton({ label, text }: { label: string; text: string }) {
  return (
    <TooltipTrigger>
      <Button variant="secondary">{label}</Button>
      <Tooltip>{text}</Tooltip>
    </TooltipTrigger>
  );
}

/**
 * A filter Tag whose label is longer than 200 px: the Tag cuts it and shows the full text in a tooltip itself. The
 * group is selectable, because a Tag that can be neither selected nor pressed does not react to hover.
 */
export function TooltipTag({ groupLabel, children }: { groupLabel: string; children: string }) {
  return (
    <TagGroup aria-label={groupLabel} selectionMode="multiple">
      <Tag id="filter">{children}</Tag>
    </TagGroup>
  );
}

/**
 * The tooltip as it looks when it is open, without a trigger: the HTML form of the component with the library's
 * classes. For the wording examples, where the text is the point. It is a picture of the text, so it has no tooltip
 * role, and it keeps the tooltip layer inside its own stacking context.
 */
export function TooltipSpecimen({ children, shortcut }: { children: ReactNode; shortcut?: string }) {
  return (
    <div style={{ isolation: 'isolate' }}>
      <div className="medo-tooltip">
        <span>{children}</span>
        {shortcut && <kbd className="medo-tooltip__shortcut">{shortcut}</kbd>}
      </div>
    </div>
  );
}

/** A button with its open tooltip, as a picture. */
export function TooltipAnatomy() {
  return (
    <div className="medo-stack medo-stack--align-center" style={{ gap: 'var(--medo-space-2)' }}>
      <TooltipSpecimen shortcut="Ctrl D">Duplicate</TooltipSpecimen>
      <IconButton variant="secondary" tooltip={false} icon={<Copy />} aria-label="Duplicate" />
    </div>
  );
}
