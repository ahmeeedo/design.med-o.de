/**
 * A printed page is always Light, ink on paper (app/print.css): this script sets the Light theme while the browser
 * prints and puts the chosen one back afterwards. It runs inline in <head>, beside the Theme Script of the library,
 * which applies the chosen theme before the first paint.
 */
const script = `(function(){var d=document.documentElement,p;addEventListener("beforeprint",function(){p=d.getAttribute("data-theme");d.setAttribute("data-theme","light")});addEventListener("afterprint",function(){p===null?d.removeAttribute("data-theme"):d.setAttribute("data-theme",p)})})()`;

export function PrintInLight() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
