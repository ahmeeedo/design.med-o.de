/** Contrast checker, /colors/contrast: the contrast of two colors and what it is enough for. The frame is ../layout.tsx. */
import type { Metadata } from 'next';
import { ContrastChecker } from '../../../components/colors/contrast-checker';
import { pageMetadata } from '../../../components/site-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Contrast checker',
  description: 'Measure the contrast of two colors and see whether it is enough for normal text, large text and icons.',
  path: '/colors/contrast',
});

export default function Page() {
  return <ContrastChecker />;
}
