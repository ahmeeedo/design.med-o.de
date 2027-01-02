/**
 * The share picture of a page, /og/<name>.png: what a chat or a social network shows next to its link. The logo, the
 * area, the title and the sentence under it, white on the brand surface. Drawn at build time, one file per page, so a new
 * page has its picture without a step by hand.
 * Size: 1200×630, the large format of Open Graph. Colors come from the tokens; the sizes are those of the picture, which
 * most apps show at a third of its width, so the text is large.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import tokens from '@med-o/design-tokens/docs/tokens.light.json';
import { getSharePages, shareName } from '../../../components/share-pages';

export const dynamic = 'force-static';
export const dynamicParams = false;

const SIZE = { width: 1200, height: 630 };
const PADDING = 80;
const LOGO = { width: 184, height: 43 };

const token = (name: string): string => {
  const value = (tokens as { name: string; value: unknown }[]).find((each) => each.name === name)?.value;
  if (typeof value !== 'string') throw new Error(`Token ${name} not found in @med-o/design-tokens.`);
  return value;
};

const read = (file: string) => readFile(path.join(process.cwd(), file));
const font = (weight: 400 | 600) => read(`node_modules/@fontsource/dm-sans/files/dm-sans-latin-${weight}-normal.woff`);

export async function generateStaticParams() {
  return (await getSharePages()).map((page) => ({ name: shareName(page.path) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const page = (await getSharePages()).find((each) => shareName(each.path) === name);
  if (!page) throw new Error(`No page for the share picture ${name}`);
  const [regular, semibold, logo] = await Promise.all([font(400), font(600), read('public/logo-white.svg')]);
  const quiet = token('text/on-brand-secondary');
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: PADDING,
          background: token('surface/brand-bold'),
          color: token('text/on-brand'),
          fontFamily: 'DM Sans',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
        <img src={`data:image/svg+xml;base64,${logo.toString('base64')}`} {...LOGO} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 32, color: quiet }}>{page.category}</div>
          <div style={{ display: 'flex', marginTop: 12, fontSize: page.title.length > 20 ? 80 : 104, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{page.title}</div>
          <div style={{ display: 'block', marginTop: 28, fontSize: 36, lineHeight: 1.4, color: quiet, lineClamp: 3 }}>{page.text}</div>
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: 'DM Sans', data: regular, weight: 400 },
        { name: 'DM Sans', data: semibold, weight: 600 },
      ],
    },
  );
}
