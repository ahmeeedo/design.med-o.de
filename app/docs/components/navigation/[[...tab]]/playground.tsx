/**
 * The Navigation on its docs page: the Playground stage. The manifest's export is the website header, which needs a
 * logo, links and actions, so the stage builds the header of the Harbor website in a preview with room for the open
 * “Features” group. The Playground passes the control values by name (`layout`, `translucent`, `align`, `actions`);
 * `actions` arrives as the name of its option.
 */
'use client';

import type { SiteHeaderProps } from '@med-o/ui/navigation';
import { NavigationSite } from './examples';

export function NavigationPlayground({
  layout,
  translucent,
  align,
  actions,
}: Pick<SiteHeaderProps, 'layout' | 'translucent' | 'align'> & { actions?: string }) {
  return <NavigationSite name="Harbor website" group="Features" layout={layout} translucent={translucent} align={align} actions={actions !== 'none'} />;
}
