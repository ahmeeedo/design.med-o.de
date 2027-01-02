/** Contrast checker, /colors/contrast: the contrast of two colors and what it is enough for. The frame is ../layout.tsx. */
import type { Metadata } from 'next';
import { ContrastChecker } from '../../../components/colors/contrast-checker';
import { TOOLS } from '../../../components/share-pages';
import { pageMetadata } from '../../../components/site-metadata';

export const metadata: Metadata = pageMetadata({ ...TOOLS.contrast, pictureOf: TOOLS.contrast.path });

export default function Page() {
  return <ContrastChecker />;
}
