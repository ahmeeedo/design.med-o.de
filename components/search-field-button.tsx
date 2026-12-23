/** The search of the site as a field in a page, for the 404 page: the library's trigger, which opens the dialog. */
'use client';

import { QuickSearchTrigger } from '@med-o/ui';
import { openSiteSearch } from './search-opener';

export function SearchFieldButton() {
  return <QuickSearchTrigger onPress={openSiteSearch} />;
}
