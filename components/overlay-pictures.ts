/**
 * The pictures of open overlays that scripts/overlay-pictures.mjs draws before the build
 * (generated/overlay-pictures.json), for the pages whose examples are only a trigger. No React; runs at build time.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { OverlayPictures } from './playground-picture';

type Pictures = Record<string, string | Omit<OverlayPictures, 'page'> | undefined>;

let pictures: Pictures | undefined;

const read = (id: string) => {
  pictures ??= JSON.parse(readFileSync(path.join(process.cwd(), 'generated', 'overlay-pictures.json'), 'utf8')) as Pictures;
  return pictures[id];
};

/** What an example opens ("dialog/3"), or undefined for an example that shows itself. */
export function overlayPicture(codeId: string): string | undefined {
  const picture = read(codeId);
  return typeof picture === 'string' ? picture : undefined;
}

/** What the Playground of a page opens with its default settings. */
export function playgroundPictures(page: string): OverlayPictures | undefined {
  const entry = read(`${page}/playground`);
  return typeof entry === 'object' ? { page, ...entry } : undefined;
}
