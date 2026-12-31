/**
 * The theme of the site: System, Light or Dark. The Theme Switch of the library in the header sets it and keeps the
 * choice, and its Theme Script applies it before the first paint (app/layout.tsx). This file only holds what the
 * site adds to them.
 */

/** The key of the choice in localStorage. The site has always used it, so people who chose before keep their theme. */
export const THEME_KEY = 'theme';

/**
 * Sets the kept choice again. React renders <html> anew when the server HTML does not fit the address, as on the 404
 * page of an unknown docs path, and the attribute the Theme Script had set is gone then.
 */
export function restoreTheme() {
  try {
    const theme = localStorage.getItem(THEME_KEY);
    if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
  } catch {
    // Storage is blocked: the page follows the system setting.
  }
}
