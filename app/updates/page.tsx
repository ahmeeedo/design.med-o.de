/**
 * Updates: the last three releases of both packages in one sentence each, then support and browsers. The full list is
 * the Changelog, and what to change before an update is on the Migration page. The releases come from the installed
 * changelogs (getVersions), so the page follows each update of the packages. Browser versions follow the design
 * system's documented support (package README and the guide "Versioning & support"). Sections are one `group` gap apart with a line between them.
 */
import type { Metadata } from 'next';
import { Card, Container, Grid, Link, Stack } from '@med-o/ui';
import { getVersions, isBreaking, type Version } from '../../components/changelog';
import { PageMain } from '../../components/page-main';
import { PageTitle } from '../../components/page-title';
import { RichText } from '../../components/rich-text';
import { pageMetadata } from '../../components/site-metadata';
import styles from './updates.module.css';

export const metadata: Metadata = pageMetadata({ title: 'Updates', path: '/updates' });

const SUPPORT = [
  { title: 'Fixes', text: 'The latest version gets every fix. Update to get it.' },
  {
    title: 'Versions',
    text: 'Until 1.0 a minor version may break. It is always marked “Breaking”, with how to update. From 1.0 on: semantic versioning.',
  },
  {
    title: 'Deprecations',
    text: 'A deprecated API keeps working for at least one more version, and your editor shows the replacement.',
  },
];

/** Minimum versions, as documented in the design system (README, guide "Versioning & support"). */
const BROWSERS = [
  { name: 'Chrome', versions: '117+' },
  { name: 'Edge', versions: '117+' },
  { name: 'Safari', versions: '17.5+, macOS and iOS' },
  { name: 'Firefox', versions: '129+' },
  { name: 'Samsung Internet', versions: '24+' },
];

/** Releases shown here. Every other one is on the Changelog. */
const LATEST = 3;

const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

/** What a release is about, in one sentence: its first new thing, else what it improved, else what it fixed. */
function headline({ entries }: Version) {
  const entry = (['new', 'improved', 'fixed'] as const).map((category) => entries.find((e) => e.category === category)).find(Boolean)!;
  return /^.*?[.](?= [A-Z`]|$)/.exec(entry.summary)?.[0] ?? entry.summary;
}

function Section({ id, title, text, children }: { id: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <Stack as="section" gap="content" className={styles.section} aria-labelledby={id}>
      <Stack gap="inline">
        <h2 id={id} className="medo-text-heading-xl">
          {title}
        </h2>
        <p className="medo-text-body-lg medo-text-secondary">{text}</p>
      </Stack>
      {children}
    </Stack>
  );
}

export default async function Updates() {
  const versions = (await getVersions()).slice(0, LATEST);

  return (
    <PageMain>
      <Container className={styles.page}>
        <Stack gap="group" data-pagefind-body data-pagefind-meta="area:Pages">
          <Stack gap="content" align="start">
            <PageTitle>Updates</PageTitle>
            <p className="medo-text-body-lg medo-text-secondary">
              The latest releases of <span translate="no">@med-o/ui</span> and <span translate="no">@med-o/design-tokens</span> in one sentence each.
            </p>
            <Link href="/docs/overview/changelog" variant="standalone" arrow>
              All changes in the Changelog
            </Link>
          </Stack>
          <ul className={styles.releases}>
            {versions.map((version) => (
              <li key={version.version} className={styles.release}>
                <Stack gap="inline">
                  <h2 className="medo-text-heading-md">{version.version}</h2>
                  {version.date && (
                    <p className="medo-text-caption medo-text-secondary">
                      <time dateTime={version.date}>{DATE.format(new Date(`${version.date}T00:00:00Z`))}</time>
                    </p>
                  )}
                </Stack>
                <Stack gap="content" align="start">
                  <p className="medo-text-body-lg">
                    <RichText text={headline(version)} />
                  </p>
                  <Stack direction="horizontal" gap="content" align="center" wrap>
                    <Link href={`/docs/overview/changelog#${version.id}`} variant="standalone" size="sm">
                      {version.entries.length === 1 ? 'See the change' : `All ${version.entries.length} changes`}
                      <span className="medo-visually-hidden"> in {version.version}</span>
                    </Link>
                    {isBreaking(version) && (
                      <Link href={`/docs/overview/migration#${version.id}`} variant="standalone" size="sm">
                        Before you update<span className="medo-visually-hidden"> to {version.version}</span>
                      </Link>
                    )}
                  </Stack>
                </Stack>
              </li>
            ))}
          </ul>
          <Section id="support" title="Support" text="What gets fixed, and for how long.">
            <Grid as="ul" minItemSize="var(--medo-size-width-xl)" className={styles.grid}>
              {SUPPORT.map((item) => (
                <li key={item.title}>
                  <Card title={item.title} variant="filled" className={styles.fill}>
                    {item.text}
                  </Card>
                </li>
              ))}
            </Grid>
            <Link href="/docs/guides/versioning-and-support" variant="standalone" arrow>
              Versioning &amp; support guide
            </Link>
          </Section>
          <Section
            id="browsers"
            title="Browsers"
            text="Every component works from these versions on. The last two versions of each are supported."
          >
            <ul className={styles.browsers}>
              {BROWSERS.map((browser) => (
                <Stack as="li" key={browser.name} gap="inline" className={styles.tile}>
                  <h3 className="medo-text-heading-sm">{browser.name}</h3>
                  <p className="medo-text-body-sm medo-text-secondary">{browser.versions}</p>
                </Stack>
              ))}
            </ul>
            <p className="medo-text-body-sm medo-text-secondary">
              Tested in every pull request: Chromium in Light and Dark, Firefox and WebKit in Light.
            </p>
          </Section>
        </Stack>
      </Container>
    </PageMain>
  );
}
