/**
 * The blocks of the area overviews (/docs/components, /docs/foundations …): one card per page with its title, its
 * excerpt and, where a picture says more than the name, a small preview. Everything comes from the content files, so a
 * new page appears here by itself.
 *
 *   <ComponentOverview />                              the components by group, with a preview and the status.
 *   <AreaPages area="guides" />                        the pages of an area.
 *   <AreaPages area="foundations" type="foundation" /> only the pages of one type; `first` puts a page of another
 *                                                      type before them, `without` leaves one out.
 *
 * The previews are pictures: the HTML that scripts/previews.mjs has drawn with the installed package, and token
 * samples for the foundations. They take no focus and are hidden from screen readers; the card's title is the link.
 * Not indexed: search finds the pages themselves. Server components.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Badge, Card, Code, Grid } from '@med-o/ui';
import { Accessibility, Bell, Heart, Search, Settings, Smartphone, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { ComponentPicture } from './component-picture';
import { COMPONENT_GROUPS, INDEX, getDocs, type DocPage } from './docs-content';
import { Heading } from './heading';
import { STATUS } from './status';
import styles from './area-overview.module.css';

/** The id of a group's heading: "Data display" → "data-display-components". */
const groupId = (group: string) => `${group.toLowerCase().replaceAll(' ', '-')}-components`;

/** The groups as sections, for “On this page”. */
export const componentGroups = async () => COMPONENT_GROUPS.map((group) => ({ id: groupId(group), label: group }));

/** The pages of an area, each once, without its overview. */
const pagesOf = async (area: DocPage['area']) => (await getDocs()).filter((doc) => doc.area === area && doc.href === doc.pageHref && doc.slug !== INDEX && !doc.unlisted);

let previews: Record<string, { html: string; wide: boolean }> | undefined;

/** The drawn picture of a component. */
function ComponentPreview({ page }: { page: string }) {
  previews ??= JSON.parse(readFileSync(path.join(process.cwd(), 'generated', 'previews.json'), 'utf8')) as NonNullable<typeof previews>;
  const preview = previews[page];
  if (!preview) throw new Error(`generated/previews.json has no "${page}"; components/component-previews.tsx draws it`);
  return <ComponentPicture html={preview.html} wide={preview.wide} size="sm" />;
}

const swatch = (token: string) => <span key={token} className={styles.swatch} style={{ background: `var(--medo-color-${token})` }} />;

/** One picture per foundation, made of the tokens it is about. */
const FOUNDATION_PREVIEWS: Record<string, ReactNode> = {
  tokens: <Code>surface-raised</Code>,
  colors: ['surface-brand-bold', 'feedback-info-solid', 'feedback-success-solid', 'feedback-warning-solid', 'feedback-danger-solid'].map(swatch),
  typography: <span className="medo-text-display-lg">Aa</span>,
  'spacing-and-sizes': ['2', '4', '6', '8', '12'].map((step) => (
    <span key={step} className={styles.bar} style={{ inlineSize: `var(--medo-space-${step})` }} />
  )),
  'elevation-and-motion': ['1', '2', '3'].map((level) => <span key={level} className={styles.level} style={{ boxShadow: `var(--medo-shadow-elevation-${level})` }} />),
  icons: [Search, Bell, Heart, Star, Settings].map((Icon, index) => <Icon key={index} />),
  accessibility: <span className={styles.focus}><Accessibility /></span>,
  content: <span className={`${styles.bubble} medo-text-body-md`}>Your changes are saved.</span>,
  'long-content': <span className={`${styles.clamp} medo-text-body-md`}>Alexandra Konstantinopoulou-Schwarzenberger</span>,
  mobile: <Smartphone className={styles.phone} />,
};

/** A foundation without a picture would show an empty box, so the build stops. */
function foundationPreview(page: DocPage) {
  const preview = FOUNDATION_PREVIEWS[page.slug];
  if (!preview) throw new Error(`components/area-overview.tsx has no picture for "${page.slug}"`);
  return preview;
}

export async function ComponentOverview() {
  const pages = await pagesOf('components');
  return (
    <>
      {COMPONENT_GROUPS.map((group) => (
        <section key={group} className="medo-prose" aria-labelledby={groupId(group)} data-pagefind-ignore="all">
          <Heading level={2} id={groupId(group)}>
            {group}
          </Heading>
          <Grid minItemSize="var(--card)" className={styles.components}>
            {pages
              .filter((page) => page.group === group)
              .map((page) => (
                <Card
                  key={page.slug}
                  title={page.title}
                  subtitle={<span className={styles.excerpt}>{page.excerpt}</span>}
                  href={page.href}
                  density="compact"
                  media={<ComponentPreview page={page.slug} />}
                  footer={
                    page.status && (
                      <Badge size="sm" tone={STATUS[page.status].tone}>
                        {STATUS[page.status].label}
                      </Badge>
                    )
                  }
                />
              ))}
          </Grid>
        </section>
      ))}
    </>
  );
}

interface AreaPagesProps {
  area: DocPage['area'];
  type?: DocPage['type'];
  /** The slug of a page that stands first, whatever its type. */
  first?: string;
}

export async function AreaPages({ area, type, first }: AreaPagesProps) {
  const all = await pagesOf(area);
  const pages = [...all.filter((page) => page.slug === first), ...all.filter((page) => (!type || page.type === type) && page.slug !== first)];
  if (!pages.length) throw new Error(`<AreaPages area="${area}"> lists no page`);
  return (
    <div data-pagefind-ignore="all">
      <Grid minItemSize={area === 'foundations' ? 'var(--medo-size-width-md)' : 'var(--medo-size-width-lg)'}>
        {pages.map((page) => (
          <Card
            key={page.slug}
            title={page.title}
            subtitle={page.excerpt}
            href={page.href}
            density="compact"
            media={
              area === 'foundations' ? (
                <div className={styles.sample} aria-hidden="true">
                  {foundationPreview(page)}
                </div>
              ) : undefined
            }
          />
        ))}
      </Grid>
    </div>
  );
}
