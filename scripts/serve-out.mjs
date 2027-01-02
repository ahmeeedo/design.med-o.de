/**
 * Serves out/ locally the way nginx serves it in production: clean URLs (/docs/a → docs/a.html), the 404 page with
 * status 404 for unknown paths, the redirects, the old addresses of Storybook and the security headers of nginx.conf, and gzip as in nginx.conf (level 6,
 * files from 1 KB, HTML and the text types listed there), so Lighthouse measures the bytes a visitor downloads and
 * every test runs under the Content Security Policy of production. No caching headers. The Playwright tests and
 * Lighthouse start it; run it by hand with `node scripts/serve-out.mjs`. Port: PORT, default 4173.
 */
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { createGzip } from 'node:zlib';
import { OUT, resolveUrlPath } from './out-files.mjs';

const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

/** What nginx compresses: text/html always, plus gzip_types (nginx serves .js as application/javascript). */
const GZIP = new Set(['.html', '.js', '.css', '.json', '.txt', '.md', '.svg']);
const GZIP_MIN_BYTES = 1024;

const NGINX = readFileSync(new URL('../nginx.conf', import.meta.url), 'utf8');

/** The `add_header <name> "<value>" always;` lines of nginx.conf. A value with a variable is left out: caching, and the tag for search engines. */
const HEADERS = Object.fromEntries([...NGINX.matchAll(/^\s*add_header (\S+) "([^"$]+)" always;$/gm)].map(([, name, value]) => [name, value]));
if (!HEADERS['Content-Security-Policy']) throw new Error('nginx.conf: no Content-Security-Policy in the form add_header <name> "<value>" always;');

/** Sends a file, gzipped when nginx would gzip it and the client accepts it. */
function send(request, response, status, file) {
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const compress =
    GZIP.has(extname(file)) &&
    statSync(file).size >= GZIP_MIN_BYTES &&
    /\bgzip\b/.test(request.headers['accept-encoding'] ?? '');
  if (!compress) {
    response.writeHead(status, { ...HEADERS, 'Content-Type': type });
    createReadStream(file).pipe(response);
    return;
  }
  response.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
  createReadStream(file).pipe(createGzip({ level: 6 })).pipe(response);
}

/** The `rewrite <pattern> <target> permanent;` lines of nginx.conf, in order; the first match wins, as in nginx. */
const REDIRECTS = [...NGINX.matchAll(/^\s*rewrite (\S+) (\S+) permanent;$/gm)].map(([, pattern, target]) => [new RegExp(pattern), target]);

/** The map of old addresses in nginx.conf: a pattern for `?path=` and its target, which may name a part of the pattern. */
const OLD_ADDRESSES = [...(/^map \$arg_path [^{]+\{([\s\S]*?)^\}/m.exec(NGINX)?.[1] ?? '').matchAll(/^\s*"~\*(\S+)"\s+(\S+);$/gm)].map(
  ([, pattern, target]) => [new RegExp(pattern, 'i'), target],
);
if (!OLD_ADDRESSES.length) throw new Error('nginx.conf: no map of old addresses in the form "~*<pattern>" <target>;');

/** Where an old address of Storybook leads, as the map and `location = /iframe.html` say. */
function oldAddress({ pathname, search }) {
  if (pathname === '/iframe.html') return `https://storybook.med-o.de/iframe.html${search}`;
  const path = pathname === '/' ? /[?&]path=([^&]*)/.exec(search)?.[1] : undefined;
  for (const [pattern, target] of path ? OLD_ADDRESSES : []) {
    const match = pattern.exec(path);
    if (match) return target.replace(/\$(\w+)/g, (_, name) => (name === 'arg_path' ? path : match.groups[name]));
  }
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const old = oldAddress(url);
  if (old) {
    response.writeHead(301, { ...HEADERS, Location: old }).end();
    return;
  }
  const path = url.pathname.replace(/\/{2,}/g, '/');
  const redirect = REDIRECTS.find(([pattern]) => pattern.test(path));
  if (redirect) {
    response.writeHead(301, { ...HEADERS, Location: path.replace(...redirect) }).end();
    return;
  }
  const file = resolveUrlPath(path);
  if (file) send(request, response, 200, file);
  else send(request, response, 404, join(OUT, '404.html'));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving ${OUT} at http://127.0.0.1:${PORT}`);
});
