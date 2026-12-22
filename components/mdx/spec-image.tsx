/**
 * Spec images in MDX: a Markdown image (![alt](/spec/<page>/<name>.svg)) or <SpecImage src alt />. The SVG is read at
 * build time and inlined, so its colors – token variables (scripts/spec-svg.mjs) – follow Light, Dark and a custom
 * brand; an <img> would not see the page's variables. One image, named by the alt text, which must name the labeled
 * parts; the drawing itself is hidden from assistive technology. Its ids get a prefix per file, so two images on a
 * page never share a clip path. Only SVGs under public/spec/ are allowed; anything else fails the build. Shared by
 * the area maps that show spec images (foundations, patterns, components).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Children, isValidElement, type CSSProperties, type ComponentPropsWithoutRef } from 'react';
import { SpecImageFocus } from './spec-image-focus';
import styles from './spec-image.module.css';

/** Images that pages may show: SVGs under public/spec/. */
const SPEC_IMAGE = /^\/spec\/[\w-]+\/[\w-]+\.svg$/;

/** The SVG with every id prefixed, and every reference to one (url(#…), href="#…") with it. */
function prefixIds(svg: string, prefix: string) {
  return svg
    .replace(/\bid="([^"]+)"/g, (_, id: string) => `id="${prefix}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}-${id})`)
    .replace(/\bhref="#([^"]+)"/g, (_, id: string) => `href="#${prefix}-${id}"`);
}

export async function SpecImage({ src, alt = '' }: ComponentPropsWithoutRef<'img'>) {
  if (typeof src !== 'string' || !SPEC_IMAGE.test(src)) throw new Error(`Image "${String(src)}": use an SVG under /spec/<page>/`);
  if (!alt.trim()) throw new Error(`Image "${src}" needs alt text that names its labeled parts`);
  const svg = await readFile(path.join(process.cwd(), 'public', src), 'utf8');
  const width = Number(/<svg[^>]*\swidth="(\d+)"/.exec(svg)?.[1]) || undefined;
  const prefix = src.replace(/^\/spec\//, 'spec-').replace(/\.svg$/, '').replaceAll('/', '-');
  const drawing = prefixIds(svg, prefix).replace('<svg', '<svg aria-hidden="true" focusable="false"');
  return (
    <span
      role="img"
      aria-label={alt}
      // A scrolling image must be reachable by keyboard. The server cannot measure: it gives the tab stop, and the
      // browser removes it when nothing scrolls (spec-image-focus.tsx).
      tabIndex={0}
      className={styles.spec}
      style={{ maxInlineSize: width ? `${width}px` : undefined, '--_width': width ? `${width}px` : undefined } as CSSProperties}
    >
      <span dangerouslySetInnerHTML={{ __html: drawing }} />
      <SpecImageFocus />
    </span>
  );
}

/**
 * A paragraph for maps that show spec images. Markdown wraps an image on its own line in <p>; a paragraph that holds
 * only a spec image renders the image alone, as a block of its own; an image inside running text fails the build.
 */
export function Paragraph({ children }: ComponentPropsWithoutRef<'p'>) {
  const parts = Children.toArray(children).filter((part) => typeof part !== 'string' || part.trim() !== '');
  const images = parts.filter((part) => isValidElement(part) && part.type === SpecImage);
  if (images.length === 0) return <p>{children}</p>;
  if (parts.length === 1) return images[0];
  const src = isValidElement<{ src?: string }>(images[0]) ? images[0].props.src : '';
  throw new Error(`Image "${src}" sits inside running text; put it on a line of its own`);
}
