/**
 * A page that stays open while a new release goes online asks for scripts that are gone: every build has new file
 * names, and the server only holds the newest. The page then loads again, once, and has the files of the new release.
 * Once: a page that was just loaded again has the newest files already, so another time would change nothing. That is
 * read from the browser's own record of how the page was opened, and nothing is stored for it.
 */

/** Younger than this, a page that was loaded again is not loaded another time, in ms. */
const JUST_LOADED = 60_000;

/** True for a script of the site that could not be loaded, in the words of Turbopack and of the browsers. */
export const isScriptGone = (error: unknown) => error instanceof Error && (error.name === 'ChunkLoadError' || /loading chunk|load chunk|dynamically imported module|importing a module script/i.test(error.message));

/**
 * Loads the page again and answers true, or changes nothing and answers false: because it was just done, or because
 * the server does not answer. Without a connection the page people read would give way to an empty one.
 */
export async function renewPage(): Promise<boolean> {
  const [opened] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (opened?.type === 'reload' && performance.now() < JUST_LOADED) return false;
  try {
    const answer = await fetch(window.location.pathname, { method: 'HEAD', cache: 'no-store' });
    // The 404 page is a page of the site as well, and its scripts are renewed like those of any other.
    if (!answer.ok && answer.status !== 404) return false;
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
