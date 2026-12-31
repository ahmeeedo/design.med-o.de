/**
 * Turbopack loader for the German built-in texts of @med-o/ui (next.config.ts): the site runs in English only, so
 * the German texts are replaced by a second name for the English ones. The library keeps working for every
 * language of the browser; it only never answers in German here.
 */
module.exports = function englishTexts() {
  return "export { en as de } from './en.js';";
};
