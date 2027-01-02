/**
 * Site search: the QuickSearch dialog behind the header's triggers and Cmd/Ctrl + K; results come from the Pagefind
 * index that `npm run build` writes to out/pagefind. Pagefind loads on the first open, never with the page, and the
 * bundler leaves its import alone – it is a file of the export, not a module of the app.
 * With an empty query the dialog lists the docs pages and the site pages, so it is never empty.
 *
 * A page whose name starts with the query comes first. The others keep the order of the search engine, which weights the title and the search words of a page (`keywords` in
 * the front matter). A page is one result, however many of its tabs match: the best tab stands for it, and a query
 * that names the page leads to its start. Otherwise the result opens at the section that matches best, and names it.
 * The engine also returns pages that match only the first letters of a word; those are no results here.
 * The names of the pages and their other names come from the menu tree and, for the tools of the site, from SITE
 * below, so they are found without the index too: when it did not load (the next search tries again), in `next dev`,
 * and with one or two wrong letters. A page with nearly the name that was typed is always in the list (“buton” finds
 * Button): first when no text holds the word as it was typed, else at the end.
 * Suggestions and results use different id
 * prefixes: React Aria keeps an item's id for its lifetime.
 */
'use client';

import { useEffect, useRef, useState, type Key } from 'react';
import { useRouter } from 'next/navigation';
import { Badge, Highlight, ListBoxSection, Option, QuickSearch } from '@med-o/ui';
import type { DocsArea } from './site-data';
import styles from './site-search.module.css';

/** The part of the Pagefind browser API this file uses (pagefind.app/docs/api). */
interface PagefindSection {
  title: string;
  url: string;
  excerpt: string;
  weighted_locations: { balanced_score: number }[];
}
interface PagefindResult extends Pick<PagefindSection, 'url' | 'excerpt'> {
  /** Set in the pages: components/docs-hero.tsx and docs-page.tsx. */
  meta: { title?: string; area?: string; description?: string; summary?: string; keywords?: string };
  sub_results: PagefindSection[];
}
interface Pagefind {
  init(): Promise<void>;
  debouncedSearch(
    term: string,
    options?: object,
    timeout?: number,
  ): Promise<{ results: { id: string; data(): Promise<PagefindResult> }[] } | null>;
}

type Status = 'idle' | 'loading' | 'ready' | 'unavailable';

interface Hit {
  /** The page, without a tab: one result per page. */
  page: string;
  /** Where the result leads: the page, a tab or a section. */
  href: string;
  title: string;
  /** The section it opens at. */
  section?: string;
  excerpt: string;
  area: string;
}

const PAGEFIND_URL = '/pagefind/pagefind.js';
const MAX_RESULTS = 10;
/** Several tabs of a page can match, so more matches are read than shown. */
const MAX_MATCHES = 24;

/**
 * The pages that are no docs, as an area of the search. Their names and texts stand here and not in the index: both
 * tools of /colors share one title and one text there, and two results would look the same. `keywords` are the words
 * of somebody who looks for the tool and does not know its name.
 */
const SITE = {
  label: 'Pages',
  pages: [
    { label: 'Home', href: '/', keywords: 'start', text: 'What med.o is, with its components in small pieces of a product.' },
    { label: 'Create', href: '/create', keywords: 'theme builder generator customize custom brand color my own font fonts radius preview playground code css', text: 'Set the colors, fonts and radius of med.o, see every component in your style and copy the code.' },
    { label: 'Color checker', href: '/colors', keywords: 'theme builder generator brand color colors palette my own base gray accessible accessibility wcag contrast', text: 'Make a theme from your own colors, see whether it is accessible, and get recommendations when it is not.' },
    { label: 'Contrast checker', href: '/colors/contrast', keywords: 'contrast ratio color colors accessible accessibility wcag aa aaa foreground background', text: 'Measure the contrast of any two colors and see what they are good for.' },
  ],
};
const isSitePage = (href: string) => SITE.pages.some((page) => page.href === href);

/** Pagefind returns the file path ("/create.html"); the site links without the extension. */
const toHref = (url: string) => url.replace(/\.html$/, '') || '/';

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
/** The excerpt as plain text: Pagefind wraps matches in <mark> and escapes the rest. */
const toText = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITIES[e]);

/** The text of a section starts with its heading, which the result names already. */
const withoutTitle = (text: string, title: string) => (text.startsWith(title) ? text.slice(title.length).replace(/^[.:\s]+/, '') : text);

const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** True when a marked word of the excerpt is a word of the query: the same start for at least 60 % of it (“buttons” finds Button). */
function isMatch(query: string, excerpts: string[]) {
  const marked = excerpts.flatMap((excerpt) => [...excerpt.matchAll(/<mark>(.*?)<\/mark>/g)].flatMap(([, text]) => wordsOf(toText(text))));
  return wordsOf(query).some((word) => {
    const start = word.slice(0, Math.max(2, Math.ceil(word.length * 0.6)));
    return marked.some((mark) => mark.startsWith(start) || mark.includes(word));
  });
}

const scoreOf = (section: PagefindSection) => Math.max(...section.weighted_locations.map((location) => location.balanced_score));
const byScore = (sections: PagefindSection[]) =>
  sections.toSorted((a, b) => scoreOf(b) - scoreOf(a) || b.weighted_locations.length - a.weighted_locations.length);

/** One result of the engine as a hit, or undefined when it only looks similar. */
function toHit(query: string, { url, excerpt, meta, sub_results: sections }: PagefindResult): Hit | undefined {
  if (!isMatch(query, [excerpt, ...sections.map((section) => section.excerpt)])) return undefined;
  const path = toHref(url);
  const page = path.split('/').slice(0, 4).join('/') || '/';
  const [name, tab] = (meta.title ?? path).split(/, (?=[^,]*$)/);
  const isFirstTab = path === page;
  const site = SITE.pages.find((each) => each.href === path);
  if (site) return { page: path, href: path, title: site.label, excerpt: site.text, area: SITE.label };
  const hit = { page, area: meta.area ?? SITE.label, title: isFirstTab ? name : `${name}, ${tab}` };
  const words = wordsOf(query);
  const named = (text = '') => words.every((word) => wordsOf(text).some((part) => part.startsWith(word)));
  const atStart = { ...hit, title: name, href: page, excerpt: meta.summary ?? meta.description ?? toText(excerpt) };
  // The query is the name of the page: its start is what people look for.
  if (named(name)) return atStart;
  // The text before the first heading has no anchor; an anchor React made up is none to link to.
  const targets = sections.filter((section) => !section.url.includes('#_'));
  const best =
    targets.find((section) => section.url.includes('#') && named(section.title)) ??
    // Another name of the page (“dropdown” for Select).
    (meta.keywords?.split(', ').some(named) ? undefined : byScore(targets)[0]);
  if (!best && meta.keywords) return atStart;
  if (!best?.url.includes('#')) return { ...hit, href: path, excerpt: meta.description ?? toText(excerpt) };
  return { ...hit, href: `${path}#${best.url.split('#')[1]}`, section: best.title, excerpt: withoutTitle(toText(best.excerpt), best.title) };
}

/**
 * Before the order of the engine: the page with this name (“button” is Button), then names that start with it (Button
 * before Toggle Button), then the tools of the site that do what the query names (Color checker for “contrast”).
 */
function rankOf(query: string, { title, page }: Hit, tools: Set<string>) {
  const [name, term] = [title.toLowerCase(), query.toLowerCase()];
  if (name === term) return 0;
  if (name.startsWith(term)) return 1;
  return tools.has(page) ? 2 : 3;
}

/** True when a text holds a word of the query as it was typed. The engine also finds texts by the first letters of a word. */
const hasWord = (query: string, results: PagefindResult[]) => {
  const words = wordsOf(query);
  return results.some(({ excerpt, sub_results: sections }) =>
    [excerpt, ...sections.map((section) => section.excerpt)].some((text) =>
      [...text.matchAll(/<mark>(.*?)<\/mark>/g)].some(([, marked]) => wordsOf(toText(marked)).some((mark) => words.some((word) => mark.startsWith(word)))),
    ),
  );
};

/** How many letters differ (inserted, left out or swapped for another), counted up to `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** An area of the docs, or the pages of the site, which bring their text with them. */
type SearchArea = { label: string; pages: { label: string; href: string; keywords?: string; text?: string }[] };

/** The pages whose name, or another name of theirs, matches the query. `typos`: with one wrong letter, or two in a long word. */
function pagesNamed(query: string, areas: SearchArea[], typos: boolean): Hit[] {
  const words = wordsOf(query);
  const fits = (word: string, part: string) => {
    const max = word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
    return typos ? distance(word, part, max) <= max : part.startsWith(word);
  };
  return areas.flatMap((area) =>
    area.pages
      .filter((page) => {
        const parts = wordsOf(`${page.label} ${page.keywords ?? ''}`);
        return words.length > 0 && words.every((word) => parts.some((part) => fits(word, part)));
      })
      .map((page) => ({ page: page.href, href: page.href, title: page.label, excerpt: page.text ?? '', area: area.label })),
  );
}

/** Option ids: the href behind a prefix, so a page is one item in the suggestions and another in the results. */
const toKey = (prefix: 'page' | 'result', href: string) => `${prefix}:${href}`;
const fromKey = (key: Key) => String(key).replace(/^(page|result):/, '');

export function SiteSearch({
  isOpen,
  onOpenChange,
  docsTree,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  docsTree: DocsArea[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const pagefind = useRef<Promise<Pagefind | null> | null>(null);
  const latest = useRef('');
  const areas: SearchArea[] = [...docsTree, SITE];

  // First open: fetch the Pagefind script. A failed import means there is no index (next dev).
  const load = () => {
    if (!pagefind.current) {
      setStatus('loading');
      const url = PAGEFIND_URL;
      pagefind.current = (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<Pagefind>)
        .then(async (api) => {
          await api.init();
          setStatus('ready');
          return api;
        })
        .catch(() => {
          // The next search tries again.
          pagefind.current = null;
          setStatus('unavailable');
          return null;
        });
    }
    return pagefind.current;
  };

  // Every open starts empty with the suggestions, whatever closed the dialog before: Esc, a result, the browser's Back.
  // The × in the field clears it.
  if (!isOpen && query) {
    setQuery('');
    setHits([]);
    setPending(false);
  }
  useEffect(() => {
    if (!isOpen) latest.current = '';
  }, [isOpen]);
  const open = (value: boolean) => {
    onOpenChange(value);
    if (value) void load();
  };

  const onInputChange = async (value: string) => {
    setQuery(value);
    const term = value.trim();
    latest.current = term;
    if (!term) {
      setHits([]);
      setPending(false);
      return;
    }
    setPending(true);
    const named = pagesNamed(term, areas, false);
    // Only when no page has the name: “card” is Card, and not also Chart.
    const similar = named.length > 0 ? [] : pagesNamed(term, areas, true);
    const tools = new Set([...named, ...similar].map((hit) => hit.page).filter(isSitePage));
    const ranked = (found: Hit[]) => found.toSorted((a, b) => rankOf(term, a, tools) - rankOf(term, b, tools));
    const api = await load();
    if (latest.current !== term) return;
    if (!api) {
      setHits(ranked([...named, ...similar]).slice(0, MAX_RESULTS));
      return setPending(false);
    }
    const search = await api.debouncedSearch(term, {}, 300);
    // null: a newer keystroke replaced this search.
    if (!search || latest.current !== term) return;
    const data = await Promise.all(search.results.slice(0, MAX_MATCHES).map((r) => r.data()));
    if (latest.current !== term) return;
    const pages = new Map<string, Hit>();
    for (const result of data) {
      const hit = toHit(term, result);
      if (hit && !pages.has(hit.page)) pages.set(hit.page, hit);
    }
    // A page with this name belongs in the list, also when the engine has better matches in the texts of others.
    for (const hit of named) if (!pages.has(hit.page)) pages.set(hit.page, hit);
    const close = similar.map((hit) => pages.get(hit.page) ?? hit);
    const others = ranked([...pages.values()].filter((hit) => !close.includes(hit)));
    // Without the word in any text it is a slip of the finger. With it, the close names keep the last places.
    setHits(hasWord(term, data) ? [...others.slice(0, MAX_RESULTS - close.length), ...close] : [...close, ...others].slice(0, MAX_RESULTS));
    setPending(false);
  };

  const term = query.trim();
  const noResults = (value: string) =>
    status !== 'unavailable'
      ? `No results for “${value}”`
      : process.env.NODE_ENV === 'development'
        ? 'Only page names here. Run npm run build and open the exported site to search the texts.'
        : 'The search did not load, so only page names are found. Type again to retry.';

  return (
    <QuickSearch
      isOpen={isOpen}
      onOpenChange={open}
      inputValue={query}
      onInputChange={onInputChange}
      clientFilter={false}
      isLoading={Boolean(term) && status !== 'unavailable' && (pending || status !== 'ready')}
      onAction={(key: Key) => router.push(fromKey(key))}
      aria-label="Search the docs"
      placeholder="Search the docs"
      noResultsLabel={noResults}
    >
      {term
        ? hits.map((hit) => (
            <Option
              key={toKey('result', hit.href)}
              id={toKey('result', hit.href)}
              textValue={hit.title}
              description={(hit.section ? `${hit.section}: ${hit.excerpt}` : hit.excerpt) || undefined}
            >
              <span className={styles.title}>
                {/* One element for the title: the row would push its marked parts away from each other. */}
                <span>
                  <Highlight text={hit.title} query={term} as="span" className="medo-option__match" />
                </span>
                <Badge size="sm">{hit.area}</Badge>
              </span>
            </Option>
          ))
        : areas.map((area) => (
            <ListBoxSection key={area.label} id={`area-${area.label}`} title={area.label}>
              {area.pages.map((page) => (
                <Option key={toKey('page', page.href)} id={toKey('page', page.href)}>
                  {page.label}
                </Option>
              ))}
            </ListBoxSection>
          ))}
    </QuickSearch>
  );
}
