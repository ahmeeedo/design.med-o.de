/**
 * Create, /create: set a look (base color, brand color, fonts, radius) and see the components in it, then copy the few
 * custom properties that make it (components/create/create.tsx). The colors of every choice are worked out and
 * checked here at build time (theme-colors.ts), so the page can say that each of them is accessible.
 */
import type { Metadata } from 'next';
import { highlight, type CodeTokens } from '@med-o/ui/highlight';
import { Create } from '../../components/create/create';
import { BRANDS, DEFAULT, FONTS, GRAYS, RADII, cssTokens, textOf, type Theme } from '../../components/create/theme';
import { getColors } from '../../components/create/theme-colors';
import { getDocs } from '../../components/docs-content';
import { PageMain } from '../../components/page-main';
import { pageMetadata } from '../../components/site-metadata';
import styles from '../../components/create/create.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Create',
  description: 'Set the brand color, base color, fonts and radius of med.o, see every component in your style and copy the code.',
  path: '/create',
});

/** The role of every character, line by line: two ways to cut the same code into pieces compare equal. */
const roles = (tokens: CodeTokens) => tokens.map((line) => line.flatMap((token) => [...token.content].map((char) => `${char}:${token.role ?? ''}`)).join(' '));

/**
 * The code of a theme is colored in the browser by a few rules of its own (cssTokens), so no highlighting code loads
 * there. Here the build colors the same code with highlight() and stops if the two differ.
 */
async function checkCodeColors(colors: Awaited<ReturnType<typeof getColors>>) {
  const themes: Theme[] = [
    { brand: BRANDS[1].id, gray: GRAYS[1].id, radius: RADII[0].id, heading: FONTS[4].id, font: FONTS[1].id },
    { brand: BRANDS[0].id, gray: GRAYS[3].id, radius: RADII[3].id, heading: FONTS[5].id, font: FONTS[5].id },
    { brand: BRANDS[0].id, gray: GRAYS[0].id, radius: RADII[2].id, heading: FONTS[0].id, font: FONTS[0].id },
    { ...DEFAULT, own: { name: 'Sun', brand: '#F5C542', gray: '#766652', tokens: { 'text/on-action': { light: 'neutral:10', dark: 'neutral:10' }, 'action/control': { light: '#826509', dark: 'primary:6' } } } },
  ];
  for (const theme of themes) {
    const ours = cssTokens(theme, colors);
    const theirs = await highlight(textOf(ours), 'css');
    const [a, b] = [roles(ours), roles(theirs)];
    const line = a.findIndex((each, i) => each !== b[i]);
    if (line >= 0 || a.length !== b.length) {
      throw new Error(`Create: the colors of the theme code differ from highlight() of @med-o/ui in line ${line + 1}:\n  ${textOf([ours[line] ?? []])}\n  ours:  ${a[line]}\n  theirs: ${b[line]}`);
    }
  }
}

export default async function Page() {
  const colors = await getColors();
  await checkCodeColors(colors);
  const pages = (await getDocs())
    .filter((doc) => doc.type === 'component' && doc.href === doc.pageHref && !doc.unlisted)
    .sort((a, b) => a.order - b.order)
    .map((doc) => ({ id: doc.slug, title: doc.title, group: doc.group ?? '' }));
  return (
    <PageMain className={styles.main}>
      <div data-pagefind-body data-pagefind-meta="area:Pages, title:Create">
        <p hidden>Set the brand color, the base color, the fonts and the radius of med.o. See the patterns and every component in your style, on a desktop, a tablet or a phone, and copy the code of your theme.</p>
      </div>
      <Create colors={colors} pages={pages} />
    </PageMain>
  );
}
