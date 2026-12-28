/** Every version of the changelog as a static file. The Changelog loads it when people search or filter (components/changelog-filters.tsx). */
import { getVersions } from '../../components/changelog';

export const dynamic = 'force-static';

export async function GET() {
  return Response.json(await getVersions());
}
