/**
 * One route per component page (components/component-route.tsx): every folder in content/docs/components/ has its
 * route app/docs/components/<page>/[[...tab]]/page.tsx, and every route has its content. A page without a route
 * would be missing from the export; a route without content stops the build with a less helpful message.
 */
import { existsSync, readdirSync } from 'node:fs';

const CONTENT = 'content/docs/components';
const ROUTES = 'app/docs/components';
const folders = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);

const pages = folders(CONTENT);
const routes = folders(ROUTES);
const problems = [
  ...pages.filter((page) => !existsSync(`${ROUTES}/${page}/[[...tab]]/page.tsx`)).map((page) => `${CONTENT}/${page}: no route – add ${ROUTES}/${page}/[[...tab]]/page.tsx (see components/component-route.tsx)`),
  ...routes.filter((route) => !pages.includes(route)).map((route) => `${ROUTES}/${route}: no content in ${CONTENT}/${route}/`),
];

if (problems.length) {
  console.error(`${problems.join('\n')}\n\n× ${problems.length} component route problem${problems.length > 1 ? 's' : ''}`);
  process.exit(1);
}
console.log(`Component routes: ${pages.length} page${pages.length === 1 ? '' : 's'}, each with its own route.`);
