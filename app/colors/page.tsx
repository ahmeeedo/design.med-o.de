/** Create a theme, /colors: a theme from a color of your own, and whether it is accessible. The frame is layout.tsx. */
import type { Metadata } from 'next';
import { ThemeMaker } from '../../components/colors/theme-maker';
import { getRules } from '../../components/create/theme-colors';
import { TOOLS } from '../../components/share-pages';
import { pageMetadata } from '../../components/site-metadata';

export const metadata: Metadata = pageMetadata({ ...TOOLS.colors, pictureOf: TOOLS.colors.path });

export default async function Page() {
  return <ThemeMaker rules={await getRules()} />;
}
