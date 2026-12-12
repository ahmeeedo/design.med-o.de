/**
 * The examples of the Toggle Button page. The buttons take their icons as elements and the groups hold their own
 * selection, so the compositions live here on the client. Every button and group has its own name, because all of
 * them are on one page.
 */
'use client';

import { AlignCenter, AlignLeft, AlignRight, BellOff, Bold, Bookmark, Columns3, Italic, LayoutGrid, List, ListTree, MessageSquare, Pin, Ruler } from 'lucide-react';
import { ToggleButton, ToggleButtonGroup, Toolbar, ToolbarSeparator } from '@med-o/ui/toggle-button';

const ROW = 'medo-stack medo-stack--horizontal medo-stack--wrap medo-stack--align-center medo-stack--justify-center';

/** The parts at a glance: one toggle button that is on, and a segmented group with its container and indicator. */
export function ToggleAnatomy() {
  return (
    <div className={`${ROW} medo-gap-content`}>
      <ToggleButton icon={<Pin />} defaultSelected>
        Pin
      </ToggleButton>
      <ToggleButtonGroup aria-label="Document mode" defaultSelectedKeys={['edit']}>
        <ToggleButton id="edit">Edit</ToggleButton>
        <ToggleButton id="preview">Preview</ToggleButton>
      </ToggleButtonGroup>
    </div>
  );
}

/** One on/off action with an icon and a label. */
export function ToggleSingle() {
  return (
    <ToggleButton icon={<MessageSquare />} defaultSelected>
      Comments
    </ToggleButton>
  );
}

/** Icon only: the name comes from aria-label and shows as a tooltip. */
export function ToggleIconOnly() {
  return <ToggleButton aria-label="Bookmark" icon={<Bookmark />} />;
}

/** A segmented group with labels: exactly one period is on. */
export function ToggleSegmented() {
  return (
    <ToggleButtonGroup aria-label="Activity period" defaultSelectedKeys={['week']}>
      <ToggleButton id="day">Day</ToggleButton>
      <ToggleButton id="week">Week</ToggleButton>
      <ToggleButton id="month">Month</ToggleButton>
    </ToggleButtonGroup>
  );
}

/** A segmented group of icons: the layout of a file list. */
export function ToggleSegmentedIcons() {
  return (
    <ToggleButtonGroup aria-label="File layout" defaultSelectedKeys={['list']}>
      <ToggleButton id="list" aria-label="List" icon={<List />} />
      <ToggleButton id="grid" aria-label="Grid" icon={<LayoutGrid />} />
      <ToggleButton id="columns" aria-label="Columns" icon={<Columns3 />} />
    </ToggleButtonGroup>
  );
}

/** A segmented group over the full width of its container: the items share the space. */
export function ToggleFullWidth() {
  return (
    <ToggleButtonGroup aria-label="Files shown" fullWidth defaultSelectedKeys={['all']}>
      <ToggleButton id="all">All</ToggleButton>
      <ToggleButton id="mine">Mine</ToggleButton>
      <ToggleButton id="shared">Shared</ToggleButton>
    </ToggleButtonGroup>
  );
}

/** A Toolbar with two groups: any combination of styles, and exactly one alignment. */
export function ToggleToolbar() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToggleButtonGroup variant="toolbar" aria-label="Style" defaultSelectedKeys={['bold']}>
        <ToggleButton id="bold" aria-label="Bold" shortcut="Mod+B" icon={<Bold />} />
        <ToggleButton id="italic" aria-label="Italic" shortcut="Mod+I" icon={<Italic />} />
      </ToggleButtonGroup>
      <ToolbarSeparator />
      <ToggleButtonGroup variant="toolbar" selectionMode="single" disallowEmptySelection aria-label="Alignment" defaultSelectedKeys={['left']}>
        <ToggleButton id="left" aria-label="Align left" icon={<AlignLeft />} />
        <ToggleButton id="center" aria-label="Align center" icon={<AlignCenter />} />
        <ToggleButton id="right" aria-label="Align right" icon={<AlignRight />} />
      </ToggleButtonGroup>
    </Toolbar>
  );
}

/**
 * Disabled, on and off: on keeps a neutral fill, so the state stays visible. The pair sits on surface/default, as in
 * a product: the example frame has the color of that fill and would hide it.
 */
export function ToggleDisabled() {
  return (
    <div
      className={`${ROW} medo-gap-inline`}
      style={{ padding: 'var(--medo-space-2)', borderRadius: 'var(--medo-radius-md)', backgroundColor: 'var(--medo-color-surface-default)' }}
    >
      <ToggleButton icon={<ListTree />} defaultSelected isDisabled>
        Outline
      </ToggleButton>
      <ToggleButton icon={<Ruler />} isDisabled>
        Ruler
      </ToggleButton>
    </div>
  );
}

/** Do: the label names what the button turns on, here shown on. */
export function ToggleNamesAction() {
  return (
    <ToggleButton icon={<BellOff />} defaultSelected>
      Mute
    </ToggleButton>
  );
}

/** Don't: the label names the state, so it is wrong while the button is off. */
export function ToggleNamesState() {
  return <ToggleButton icon={<BellOff />}>Muted</ToggleButton>;
}
