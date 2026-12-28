/**
 * The release lists as MDX data blocks. <ReleaseList /> is the Changelog: the newest versions with search and filters
 * over all of them. <OlderReleases /> is the page behind it with every other version. Their version headings join
 * "On this page" through DATA_BLOCKS in docs-page.tsx. The URL-bound filters read useSearchParams, which a static
 * export renders in the browser only, so the Suspense fallback, the same view without a URL, puts the versions into
 * the HTML. The older versions reach the search as /changelog.json (app/changelog.json/route.ts), loaded when people
 * filter, so the page does not carry them.
 */
import { Suspense } from 'react';
import { Link, Stack } from '@med-o/ui';
import { RECENT, getVersions } from './changelog';
import { ChangelogFromUrl, ChangelogView } from './changelog-filters';
import { Release } from './release';

export async function ReleaseList() {
  const versions = await getVersions();
  const recent = versions.slice(0, RECENT);
  const older = versions.slice(RECENT).map((version) => version.id);
  return (
    <Suspense fallback={<ChangelogView versions={recent} older={older.length} />}>
      <ChangelogFromUrl recent={recent} older={older} />
    </Suspense>
  );
}

export async function OlderReleases() {
  const versions = (await getVersions()).slice(RECENT);
  return (
    <Stack gap="items">
      <p>
        <Link href="/docs/overview/changelog">Search all releases on the Changelog</Link>
      </p>
      {versions.map((version) => (
        <Release key={version.version} version={version} id={version.id} />
      ))}
    </Stack>
  );
}
