/**
 * One screen of the patterns as a page of its own, /screens/<name>: what the frame on a pattern page shows, and what
 * “Open in a new tab” opens. An example and no content, so search engines and the search of the site leave it out.
 */
import type { Metadata } from 'next';
import { SCREEN_NAMES } from '../../../components/screens/names';
import { Screen } from '../../../components/screens/screens';
import { SITE_NAME } from '../../../components/site-metadata';

export const dynamicParams = false;

export const generateStaticParams = () => SCREEN_NAMES.map((name) => ({ name }));

export async function generateMetadata({ params }: PageProps<'/screens/[name]'>): Promise<Metadata> {
  const { name } = await params;
  const title = name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' ');
  return { title: { absolute: `${title}, an example of ${SITE_NAME}` }, robots: { index: false } };
}

export default async function Page({ params }: PageProps<'/screens/[name]'>) {
  return (
    <div data-screen="">
      <Screen name={(await params).name} />
    </div>
  );
}
