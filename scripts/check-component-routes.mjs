/**
 * One route per component page (components/component-route.tsx): every folder in content/docs/components/ has its
 * route app/docs/components/<page>/[[...tab]]/page.tsx, and every route has its content. A page without a route
 * would be missing from the export; a route without content stops the build with a less helpful message.
 * And no example paints its own default surface: the example frame is that surface (components/component-example.tsx),
 * so a second box inside it only adds padding. An example that needs the subtle surface sets surface="subtle".
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const CONTENT = 'content/docs/components';
const ROUTES = 'app/docs/components';
const folders = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);

const pages = folders(CONTENT);
const routes = folders(ROUTES);
const problems = [
  ...pages.filter((page) => !existsSync(`${ROUTES}/${page}/[[...tab]]/page.tsx`)).map((page) => `${CONTENT}/${page}: no route – add ${ROUTES}/${page}/[[...tab]]/page.tsx (see components/component-route.tsx)`),
  ...routes.filter((route) => !pages.includes(route)).map((route) => `${ROUTES}/${route}: no content in ${CONTENT}/${route}/`),
  ...routes.flatMap((route) =>
    ['examples.tsx', 'playground.tsx']
      .map((file) => `${ROUTES}/${route}/[[...tab]]/${file}`)
      .filter((file) => existsSync(file))
      .flatMap((file) =>
        readFileSync(file, 'utf8')
          .split('\n')
          .flatMap((line, i) => (/background(Color)?:[^,}]*--medo-color-surface-default/.test(line) ? [`${file}:${i + 1}: paints surface/default – the example frame already is that surface; remove the box`] : [])),
      ),
  ),
];

if (problems.length) {
  console.error(`${problems.join('\n')}\n\n× ${problems.length} component page problem${problems.length > 1 ? 's' : ''}`);
  process.exit(1);
}
console.log(`Component routes: ${pages.length} page${pages.length === 1 ? '' : 's'}, each with its own route.`);
