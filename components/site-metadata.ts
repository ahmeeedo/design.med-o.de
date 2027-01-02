/**
 * Search and share metadata in one place: the site name, the base URL, the Open Graph image and the per-page fields.
 * Next merges metadata shallowly, so a page that sets openGraph replaces the layout's whole object; pageMetadata
 * therefore returns every field a page needs (canonical, Open Graph, Twitter) in one go. The title template in the
 * root layout adds " | med.o Design System" to the document title; Open Graph and Twitter get the full title here.
 * Base URL: SITE_URL, default the production host. Every other host serves the same tags but sends noindex (nginx.conf).
 * No React; runs at build time only.
 */
import type { Metadata } from 'next';
import { shareName } from './share-pages';

export const SITE_NAME = 'med.o Design System';
export const SITE_DESCRIPTION =
  'An open-source design system for digital products: tokens, styles and React components.';
export const SITE_URL = new URL(process.env.SITE_URL || 'https://design.med-o.de');

/** Home in a list of search results: the name, then what it is. */
export const HOME_TITLE = `${SITE_NAME} | Accessible React components`;

/** The logo, for pages without a picture of their own, built by scripts/og-image.mjs. */
const LOGO_IMAGE = '/og.png';

/** The picture of a page with its title (app/og). */
const ownImage = (path: string) => `/og/${shareName(path)}`;

/** Open Graph and Twitter fields shared by every page; the root layout uses them for pages without their own. */
export const shareMetadata = (title: string, description: string, path?: string, image = LOGO_IMAGE): Metadata => ({
  openGraph: { type: 'website', siteName: SITE_NAME, title, description, url: path, images: [{ url: image, width: 1200, height: 630, alt: title }] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
});

/**
 * The metadata of one page: title (the layout's template completes it), description, canonical URL and the share
 * tags. path is the page's URL path, e.g. "/docs/overview/introduction"; without a title the page is the home page.
 * `pictureOf`: the path of the page whose share picture it uses (share-pages.ts); without it, the logo.
 */
export function pageMetadata({ title, description = SITE_DESCRIPTION, path, pictureOf }: { title?: string; description?: string; path: string; pictureOf?: string }): Metadata {
  return {
    title: title ?? { absolute: HOME_TITLE },
    description,
    alternates: { canonical: path },
    ...shareMetadata(title ? `${title} | ${SITE_NAME}` : HOME_TITLE, description, path, pictureOf && ownImage(pictureOf)),
  };
}
