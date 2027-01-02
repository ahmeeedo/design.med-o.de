/**
 * The pages with a share picture of their own (app/og/[name]/route.tsx): every docs page, one for all its tabs, and the
 * tools. Home and the legal pages share public/og.png with the logo. Read at build time only.
 */
import { getDocs } from './docs-content';

export interface SharePage {
  /** The line above the title, such as “Components”. */
  category: string;
  title: string;
  text: string;
  path: string;
}

/** The tools, with the title and the description their pages also use as metadata. */
export const TOOLS = {
  create: {
    title: 'Create your theme',
    description: 'Set the brand color, base color, fonts and radius of med.o, see every component in your style and copy the code.',
    path: '/create',
  },
  colors: {
    title: 'Color checker',
    description: 'Make a theme from your own colors, see whether it is accessible, and get recommendations when it is not.',
    path: '/colors',
  },
  contrast: {
    title: 'Contrast checker',
    description: 'Measure the contrast of two colors and see whether it is enough for normal text, large text and icons.',
    path: '/colors/contrast',
  },
} as const;

/** "/docs/components/button" → "components-button.png". */
export const shareName = (path: string) => `${path.replace(/^\/(docs\/)?/, '').replaceAll('/', '-')}.png`;

export async function getSharePages(): Promise<SharePage[]> {
  const docs = (await getDocs()).filter((doc) => doc.href === doc.pageHref);
  return [
    ...Object.values(TOOLS).map(({ title, description, path }) => ({ category: 'Tools', title, text: description, path })),
    ...docs.map((doc) => ({ category: doc.areaLabel, title: doc.title, text: doc.summary, path: doc.pageHref })),
  ];
}
