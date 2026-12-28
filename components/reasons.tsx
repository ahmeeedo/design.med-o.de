/**
 * The six reasons to use med.o, each with an icon, a title and a sentence: on Showcase and on the Introduction. The
 * reasons stand under an h2, so their titles are h3. Server component.
 */
import { Grid, ListRowIcon, Stack } from '@med-o/ui';
import { Eye, Globe, LayoutGrid, Link as LinkIcon, ListChecks, SunMoon } from 'lucide-react';
import styles from './reasons.module.css';

const REASONS = [
  {
    icon: <Eye />,
    title: 'Accessible by default',
    text: 'Built for WCAG 2.2 AA in Light and Dark. Keyboard, focus and screen reader behavior come from React Aria.',
  },
  {
    icon: <ListChecks />,
    title: 'Tested on every change',
    text: 'Every story runs axe and interaction tests in Chromium, WebKit and Firefox.',
  },
  {
    icon: <LinkIcon />,
    title: 'Figma and code in sync',
    text: 'Tokens come from the Figma library. Design and code use the same names.',
  },
  {
    icon: <SunMoon />,
    title: 'Your brand, Light and Dark',
    text: 'Override a few color tokens and every component follows, in both themes.',
  },
  {
    icon: <LayoutGrid />,
    title: 'React first',
    text: 'Components for React 19 and a theme for Tailwind CSS v4. The tokens and styles work in any other stack too.',
  },
  {
    icon: <Globe />,
    title: 'Open source',
    text: 'MIT licensed and documented. The source, the changelog and the Figma library are public.',
  },
];

export function Reasons() {
  return (
    <Grid as="ul" minItemSize="var(--medo-size-width-xl)" gap="items" className={styles.reasons}>
      {REASONS.map((reason) => (
        <Stack as="li" key={reason.title} gap="content" align="start">
          <ListRowIcon size="lg" tone="brand">
            {reason.icon}
          </ListRowIcon>
          <h3 className="medo-text-heading-sm">{reason.title}</h3>
          <p className="medo-text-body-sm medo-text-secondary">{reason.text}</p>
        </Stack>
      ))}
    </Grid>
  );
}
