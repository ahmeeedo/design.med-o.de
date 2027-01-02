/**
 * The code of a Playground as scripts/playground-code.mjs prepares it before the build (generated/playground-code.json).
 * No React; runs at build time.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { PlaygroundCode } from './playground-code';

let samples: Record<string, PlaygroundCode | undefined> | undefined;

/** The sample of a component page; none for a function such as toast(), which is no element. */
export function playgroundSample(page: string): PlaygroundCode | undefined {
  samples ??= JSON.parse(readFileSync(path.join(process.cwd(), 'generated', 'playground-code.json'), 'utf8')) as Record<string, PlaygroundCode>;
  return samples[page];
}
