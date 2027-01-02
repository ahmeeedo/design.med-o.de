/**
 * The code under a Playground for the settings people chose. The build hands over the sample of the page in pieces
 * (scripts/playground-code.mjs, from components/playground-samples.tsx): its lines, the element that takes the
 * settings, and what every option writes. This file only puts the pieces together, so neither a formatter nor
 * highlighting code reaches the browser. No React; the scripts that build and check the samples load it too.
 */
import type { CodeToken, CodeTokens } from '@med-o/ui';

/** One prop as it is written, name and value. An element as its value can take several lines. */
export interface CodeAttribute {
  name: string;
  /** Missing in an option that takes the prop away. */
  lines?: CodeTokens;
}
/** What an option changes at the element. */
export interface CodeChange {
  attributes: CodeAttribute[];
  /** Another content, in place of the one of the sample. */
  content?: CodeTokens;
}
/** The element that takes the settings. */
export interface CodeElement {
  indent: number;
  attributes: CodeAttribute[];
  content: CodeTokens;
}
export interface CodeImport {
  name: string;
  from: string;
  /** The name in its package, where the sample gives it another one. */
  as?: string;
}
export interface PlaygroundCode {
  tag: string;
  lines: (CodeToken[] | CodeElement)[];
  /** By setting and option, without the options that are the default. */
  settings: Record<string, Record<string, CodeChange>>;
  /** Every import the sample can need, whatever is chosen. */
  imports: CodeImport[];
}

/** As long as the lines of “Show code”: fits the column without scrolling sideways. */
export const LINE = 84;

const lengthOf = (line: CodeToken[]) => line.reduce((length, { content }) => length + content.length, 0);
const indented = (lines: CodeTokens, by: number): CodeTokens => lines.map((line) => (line.length ? [{ content: ' '.repeat(by) }, ...line] : line));

function printElement(tag: string, { indent, attributes, content }: CodeElement): CodeTokens {
  const name: CodeToken = { content: tag, role: 'constant' };
  const open: CodeToken[] = [{ content: '<' }, name];
  const close: CodeToken[] = [{ content: '</' }, name, { content: '>' }];
  const isShort = attributes.every(({ lines }) => lines?.length === 1);
  const start = [...open, ...attributes.flatMap(({ lines = [] }) => lines.flatMap((line) => [{ content: ' ' }, ...line]))];
  const fits = (line: CodeToken[]) => isShort && indent + lengthOf(line) <= LINE;
  const one = content.length === 0 ? [...start, { content: ' />' }] : [...start, { content: '>' }, ...content[0], ...close];
  if (content.length < 2 && fits(one)) return indented([one], indent);
  const head = content.length === 0 ? undefined : [...start, { content: '>' }];
  return indented(
    [
      ...(head && fits(head) ? [head] : [open, ...attributes.flatMap(({ lines = [] }) => indented(lines, 2)), [{ content: head ? '>' : '/>' }]]),
      ...(head ? [...indented(content, 2), close] : []),
    ],
    indent,
  );
}

/** React first, then the packages A to Z, then the library: the order of “Show code”. */
const rankOf = (from: string) => (from === 'react' ? 0 : from.startsWith('@med-o/') ? 2 : 1);

function printImports(imports: CodeImport[]): CodeTokens {
  const packages = [...new Set(imports.map(({ from }) => from))].sort((a, b) => rankOf(a) - rankOf(b) || a.localeCompare(b));
  return packages.map((from) => {
    const names = imports.filter((each) => each.from === from).sort((a, b) => a.name.localeCompare(b.name));
    return [
      { content: 'import', role: 'keyword' },
      { content: ' { ' },
      ...names.flatMap(({ name, as }, i): CodeToken[] => [
        ...(i ? [{ content: ',', role: 'punctuation' as const }, { content: ' ' }] : []),
        { content: name },
        ...(as ? [{ content: ' ' }, { content: 'as', role: 'keyword' as const }, { content: ` ${as}` }] : []),
      ]),
      { content: ' } ' },
      { content: 'from', role: 'keyword' },
      { content: ' ' },
      { content: `'${from}'`, role: 'string' },
      { content: ';' },
    ];
  });
}

/** `chosen`: the settings that apply now, by name. An option that is the default is not in the code. */
export function playgroundCode({ tag, lines, settings, imports }: PlaygroundCode, chosen: Record<string, string | boolean>): { code: string; tokens: CodeTokens } {
  const changes = Object.entries(chosen).flatMap(([name, option]) => settings[name]?.[String(option)] ?? []);
  const body = lines.flatMap((line) => {
    if (Array.isArray(line)) return [line];
    // A prop the sample has already keeps its place, a new one follows the others.
    const attributes = new Map(line.attributes.map((each) => [each.name, each]));
    for (const change of changes) for (const each of change.attributes) attributes.set(each.name, each);
    return printElement(tag, { indent: line.indent, attributes: [...attributes.values()].filter((each) => each.lines), content: changes.findLast((change) => change.content)?.content ?? line.content });
  });
  const text = (of: CodeTokens) => of.map((line) => line.map(({ content }) => content).join('')).join('\n');
  const written = text(body);
  // Another option can bring an element that is not there now: a component stands behind “<”, a function before “(”.
  const used = imports.filter(({ name, as = name }) => new RegExp(`<${as}\\b|\\b${as}\\(`).test(written));
  const tokens = [...printImports(used), [], ...body];
  return { code: text(tokens), tokens };
}
