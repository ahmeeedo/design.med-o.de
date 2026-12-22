/**
 * Puts the facts about the installed packages into the content: `{facts.version}` in an MDX file, in a sentence, in
 * inline code or in a code block, becomes the value from generated/facts.json (written by scripts/facts.mjs before
 * every build). A name that does not exist fails the build with the file. No React, never in the browser.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

const FILE = path.join(process.cwd(), 'generated', 'facts.json');

let facts: Record<string, string | number> | undefined;

/** The source of a content file with every `{facts.name}` replaced. */
export function fillFacts(source: string, file: string): string {
  return source.replace(/\{facts\.(\w+)\}/g, (_, name: string) => {
    facts ??= JSON.parse(readFileSync(FILE, 'utf8')) as Record<string, string | number>;
    const value = facts[name];
    if (value === undefined) throw new Error(`${file}: there is no fact "${name}". The names are in scripts/facts.mjs: ${Object.keys(facts).join(', ')}`);
    return String(value);
  });
}
