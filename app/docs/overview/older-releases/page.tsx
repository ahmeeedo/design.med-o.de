/**
 * The page “Older releases” at /docs/overview/older-releases: every version that is not on the Changelog any more. A
 * route of its own like the Changelog, for the same reason (app/docs/overview/changelog/page.tsx).
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDoc } from '../../../../components/docs-content';
import { DocsPage, docMetadata } from '../../../../components/docs-page';
import { baseComponents } from '../../../../components/mdx/base';
import { OlderReleases } from '../../../../components/release-list';

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getDoc('overview', 'older-releases');
  return doc ? docMetadata(doc) : {};
}

export default async function Page() {
  const doc = await getDoc('overview', 'older-releases');
  if (!doc) notFound();
  return <DocsPage doc={doc} components={{ ...baseComponents, OlderReleases }} />;
}
