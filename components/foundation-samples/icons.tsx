/**
 * Icon samples for the Icons foundation, server-rendered: the three icon sizes next to the text they pair with, the
 * icons with a fixed meaning in med.o, and do and don't samples. Only this curated set is imported – never a grid of
 * the whole lucide-react package, which lucide.dev shows. lucide-react's shared Icon is a client module that the site
 * shell loads already; each glyph here reaches the page as its SVG markup, so the set adds no per-icon code.
 * Sizes and colors come from the --medo-* tokens; the px values are read from the token docs, never typed here.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  Info,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  TriangleAlert,
  Upload,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Grid, Stack } from '@med-o/ui';
import { tokenByName } from '../color-samples';

/** A box of one icon size token, so the glyph is exactly as large as the token says. */
const sized = (size: 'sm' | 'md' | 'lg'): CSSProperties => ({
  inlineSize: `var(--medo-size-icon-${size})`,
  blockSize: `var(--medo-size-icon-${size})`,
  flexShrink: 0,
});

const panel: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--medo-space-2)',
  minBlockSize: 'var(--medo-size-control-lg)',
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-surface-subtle)',
  color: 'var(--medo-color-text-primary)',
};

const SIZES = [
  { size: 'sm', text: 'medo-text-label-md', label: 'Export', pairs: 'With 14 px text: Button sm and md, fields, Menu, Listbox and Tabs in their default size, field errors.' },
  { size: 'md', text: 'medo-text-label-lg', label: 'Export', pairs: 'With 16 px text: Button lg and the lg sizes of fields, Menu, Listbox and Tabs. Also: Icon Button md, Alert, Accordion.' },
  { size: 'lg', text: undefined, label: undefined, pairs: 'Alone: Icon Button lg, the icon tile of Empty State, Accordion lg.' },
] as const;

/** "1.25rem" → "20 px" at the 16 px root. */
const px = (value: string | number) => {
  const rem = /^(\d*\.?\d+)rem$/.exec(String(value));
  return rem ? `${Number(rem[1]) * 16} px` : String(value);
};

/** The three icon sizes, each next to the text it pairs with; the lg sample stands alone, as in an Icon Button. */
export async function IconSizes() {
  const tokens = await Promise.all(SIZES.map(({ size }) => tokenByName(`size/icon/${size}`)));
  return (
    <Grid minItemSize="var(--medo-size-width-md)">
      {SIZES.map(({ size, text, label, pairs }, index) => (
        <Stack key={size} gap="inline">
          <div style={panel}>
            <Settings style={sized(size)} aria-hidden="true" />
            {label && <span className={text}>{label}</span>}
          </div>
          <p className="medo-text-code-sm medo-text-secondary" translate="no">
            {tokens[index].name} · {px(tokens[index].light)}
          </p>
          <p className="medo-text-body-sm medo-text-secondary">{pairs}</p>
        </Stack>
      ))}
    </Grid>
  );
}

const MEANINGS: [LucideIcon, string, string][] = [
  [X, 'X', 'Close a dialog, sheet, popover or toast; remove a tag or a file.'],
  [Ellipsis, 'Ellipsis', 'More actions. Opens a Menu.'],
  [Plus, 'Plus', 'Create or add.'],
  [Pencil, 'Pencil', 'Edit.'],
  [Copy, 'Copy', 'Copy to the clipboard.'],
  [Trash2, 'Trash2', 'Delete. Last in its group.'],
  [Archive, 'Archive', 'Archive.'],
  [Download, 'Download', 'Download or export.'],
  [Upload, 'Upload', 'Upload files.'],
  [Search, 'Search', 'Search field, quick search, no results.'],
  [ChevronDown, 'ChevronDown', 'Opens a list or a panel: Select, Combobox, Accordion, navigation groups.'],
  [ChevronRight, 'ChevronRight', 'Goes deeper: list rows, submenus, breadcrumbs, next page.'],
  [ChevronLeft, 'ChevronLeft', 'Goes back: previous page, back in a Bottom Sheet.'],
  [ArrowRight, 'ArrowRight', 'A standalone Link that leads on.'],
  [ExternalLink, 'ExternalLink', 'A link to another website.'],
  [Check, 'Check', 'Selected or done.'],
  [Info, 'Info', 'Tone info.'],
  [CircleCheck, 'CircleCheck', 'Tone success.'],
  [TriangleAlert, 'TriangleAlert', 'Tone warning.'],
  [CircleAlert, 'CircleAlert', 'Tone danger and field errors.'],
];

const tile: CSSProperties = {
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  inlineSize: 'var(--medo-size-control-md)',
  blockSize: 'var(--medo-size-control-md)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-surface-subtle)',
  color: 'var(--medo-color-text-primary)',
};

/** The icons with one meaning across med.o, as the components use them. Name: the lucide-react import. */
export function IconMeanings() {
  return (
    <Grid as="ul" minItemSize="var(--medo-size-width-md)" aria-label="Icons with a fixed meaning" style={{ listStyle: 'none', padding: 0 }}>
      {MEANINGS.map(([Glyph, name, meaning]) => (
        <Stack as="li" key={name} direction="horizontal" align="start">
          <span style={tile}>
            <Glyph style={sized('md')} aria-hidden="true" />
          </span>
          <Stack gap="inline">
            <span className="medo-text-code-sm" translate="no">
              {name}
            </span>
            <span className="medo-text-body-sm medo-text-secondary">{meaning}</span>
          </Stack>
        </Stack>
      ))}
    </Grid>
  );
}

const EXAMPLE_ICONS = { 'circle-alert': CircleAlert, 'trash-2': Trash2, download: Download } satisfies Record<string, LucideIcon>;

const TONES = { primary: 'text-primary', danger: 'text-danger' } as const;

export interface IconExampleProps {
  /** One of the sample icons, by its lucide.dev name. */
  icon: keyof typeof EXAMPLE_ICONS;
  /** The text next to the icon; leave it out for an icon alone. */
  text?: string;
  /** Color of icon and text, as a text token. Default primary. */
  tone?: keyof typeof TONES;
  /** What the sample shows, read as the name of the picture. */
  label: string;
}

/** A do or don't sample: an icon with or without its text, shown as a picture named by `label`. */
export function IconExample({ icon, text, tone = 'primary', label }: IconExampleProps): ReactNode {
  const Glyph = EXAMPLE_ICONS[icon];
  return (
    <div
      role="img"
      aria-label={label}
      style={{ ...panel, justifyContent: 'center', minBlockSize: 'var(--medo-size-width-3xs)', color: `var(--medo-color-${TONES[tone]})` }}
    >
      <Glyph style={sized('sm')} aria-hidden="true" />
      {text && (
        <span className="medo-text-body-sm" aria-hidden="true">
          {text}
        </span>
      )}
    </div>
  );
}
