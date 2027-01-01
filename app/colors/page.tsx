/** Create a theme, /colors: a theme from a color of your own, and whether it is accessible. The frame is layout.tsx. */
import type { Metadata } from 'next';
import { ThemeMaker } from '../../components/colors/theme-maker';
import { getRules } from '../../components/create/theme-colors';
import { pageMetadata } from '../../components/site-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Color checker',
  description: 'Make a theme from your own colors, see whether it is accessible, and get recommendations when it is not.',
  path: '/colors',
});

export default async function Page() {
  return <ThemeMaker rules={await getRules()} />;
}
