/**
 * Opens the site search from a page. The dialog belongs to the header (components/site-header.tsx), which listens for
 * this event; a page such as the 404 page only asks for it.
 */
export const OPEN_SEARCH = 'site:open-search';

export const openSiteSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH));
