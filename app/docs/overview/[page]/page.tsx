/**
 * Overview pages at /docs/overview/<page>, from content/docs/overview/<page>.mdx, with the overview MDX map:
 * tables and the blocks that read the packages. The Changelog and
 * its older releases have static routes next to this one, so they are skipped here.
 * How area routes work: components/docs-route.ts.
 */
import type { Metadata } from 'next';
import { DocsPage } from '../../../../components/docs-page';
import { docForParams, docsMetadata, docsStaticParams } from '../../../../components/docs-route';
import { overviewComponents } from '../../../../components/mdx/overview';

const AREA = 'overview';

export const dynamicParams = false;

export function generateStaticParams() {
  return docsStaticParams(AREA, { skip: ['changelog', 'older-releases'] });
}

export async function generateMetadata({ params }: PageProps<'/docs/overview/[page]'>): Promise<Metadata> {
  return docsMetadata(AREA, await params);
}

export default async function Page({ params }: PageProps<'/docs/overview/[page]'>) {
  return <DocsPage doc={await docForParams(AREA, await params)} components={overviewComponents} />;
}
