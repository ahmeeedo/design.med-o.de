/**
 * Applies the stored theme before the first paint, so the page never flashes in the wrong theme.
 * Runs inline in <head> while the browser parses the HTML; <html> carries suppressHydrationWarning because the
 * script may add data-theme before React hydrates. A printed page is always Light, ink on paper (app/print.css).
 */
/** localStorage key of the theme choice. */
export const THEME_KEY = 'theme';

const script = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}var d=document.documentElement,p;addEventListener("beforeprint",function(){p=d.getAttribute("data-theme");d.setAttribute("data-theme","light")});addEventListener("afterprint",function(){p===null?d.removeAttribute("data-theme"):d.setAttribute("data-theme",p)})})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
