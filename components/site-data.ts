import type { Status } from './docs-content';

/**
 * The links of the site shell in one place: page links, resources and the feedback targets.
 * Header, mobile menu, docs sidebar and footer all read from here, so a link changes in one spot.
 */

export interface SiteLink {
  label: string;
  href: string;
}

/** One area of the docs tree, built from the content files (see docs-content.ts). */
export interface DocsArea {
  label: string;
  /**
   * Pages with their status when the front matter sets one; the sidebar shows a badge for pages that are not stable.
   * Component pages name their group; the sidebar shows the pages of a group under its title. `exact` marks the
   * overview of the area: it is the current page only on its own URL. `keywords`: other names of the page, for the search.
   */
  pages: (SiteLink & { status?: Status; group?: string; exact?: boolean; keywords?: string })[];
}

/** Page links in the header and the mobile menu. Home has none: the logo leads there. */
export const PAGES: (SiteLink & { match: string })[] = [
  { label: 'Docs', href: '/docs/overview/introduction', match: '/docs' },
  { label: 'Create', href: '/create', match: '/create' },
  { label: 'Colors', href: '/colors', match: '/colors' },
];

export const STORYBOOK_URL = 'https://storybook.med-o.de';

/** The Storybook docs page of a story id, e.g. "components-actions-button--docs". */
export const storybookDocsUrl = (storybookId: string) => `${STORYBOOK_URL}/?path=/docs/${storybookId}`;

/** External resources: header popover, mobile menu. Each opens a new tab. */
export const RESOURCES: SiteLink[] = [
  { label: 'Storybook', href: STORYBOOK_URL },
  { label: 'Figma library', href: 'https://www.figma.com/design/vOTfMtcpCwAJjuSZUkfpfj/med.o-Design-System' },
  { label: 'GitHub', href: 'https://github.com/ahmeeedo/medo-design_system' },
  { label: 'npm', href: 'https://www.npmjs.com/package/@med-o/ui' },
];

/** The design system on GitHub: its source, its issues and its releases. */
export const REPO_URL = RESOURCES.find((resource) => resource.label === 'GitHub')!.href;
export const NPM_URL = RESOURCES.find((resource) => resource.label === 'npm')!.href;

/** New issue in the docs repo: content feedback on any page. */
export const FEEDBACK_URL = 'https://github.com/ahmeeedo/design.med-o.de/issues/new';

/** A new GitHub issue with its title and body filled in. */
export const issueUrl = (base: string, title: string, body: string) =>
  `${base}?${new URLSearchParams({ title, body }).toString()}`;

/** The page a docs path belongs to: a tab is a part of its page, "/docs/components/button/code" of ".../button". */
const pageOf = (path: string) => path.split(/[?#]/)[0].split('/').slice(0, 4).join('/');

/** True when a link leads from one tab of a docs page to another tab of the same page. */
export const isTabChange = (from: string, to: string) => (isWithin(from, '/colors') && isWithin(to, '/colors')) || (/^\/docs\/[^/]+\/[^/]+/.test(to) && !to.includes('#') && from !== to && pageOf(from) === pageOf(to));

/** True when `pathname` is `match` or below it. */
export const isWithin = (pathname: string, match: string) => pathname === match || pathname.startsWith(`${match}/`);
