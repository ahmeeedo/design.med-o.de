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
 * The names of the pages and their other names come from the menu tree, so they are found without the index too: when it
 * did not load (the next search tries again), in `next dev`, and with one or two wrong letters.
 * Suggestions and results use different id
 * prefixes: React Aria keeps an item's id for its lifetime.
 */
'use client';

import { useRef, useState, type Key } from 'react';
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

/** The area of the site pages (Home, Showcase, Updates), as their data-pagefind-meta names it. */
const SITE_AREA = 'Pages';

const SITE_PAGES = [
  { label: 'Home', href: '/' },
  { label: 'Showcase', href: '/showcase' },
  { label: 'Updates', href: '/updates' },
];

/** Pagefind returns the file path ("/showcase.html"); the site links without the extension. */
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
  const hit = { page, area: meta.area ?? SITE_AREA, title: isFirstTab ? name : `${name}, ${tab}` };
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

/** Before the order of the engine: the page with this name (“button” is Button), then names that start with it (Button before Toggle Button). */
function rankOf(query: string, { title }: Hit) {
  const [name, term] = [title.toLowerCase(), query.toLowerCase()];
  if (name === term) return 0;
  return name.startsWith(term) ? 1 : 2;
}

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

/** The pages whose name, or another name of theirs, matches the query. `typos`: with one wrong letter, or two in a long word. */
function pagesNamed(query: string, docsTree: DocsArea[], typos: boolean): Hit[] {
  const words = wordsOf(query);
  const fits = (word: string, part: string) => {
    const max = word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
    return typos ? distance(word, part, max) <= max : part.startsWith(word);
  };
  return docsTree.flatMap((area) =>
    area.pages
      .filter((page) => {
        const parts = wordsOf(`${page.label} ${page.keywords ?? ''}`);
        return words.length > 0 && words.every((word) => parts.some((part) => fits(word, part)));
      })
      .map((page) => ({ page: page.href, href: page.href, title: page.label, excerpt: '', area: area.label })),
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

  // Every open starts empty with the suggestions. The dialog closes on Esc at once; the × in the field clears it.
  const open = (value: boolean) => {
    onOpenChange(value);
    if (value) void load();
    else {
      latest.current = '';
      setQuery('');
      setHits([]);
      setPending(false);
    }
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
    const named = pagesNamed(term, docsTree, false);
    const similar = () => pagesNamed(term, docsTree, true);
    const show = (found: Hit[]) => setHits(found.toSorted((a, b) => rankOf(term, a) - rankOf(term, b)).slice(0, MAX_RESULTS));
    const api = await load();
    if (latest.current !== term) return;
    if (!api) {
      show(named.length > 0 ? named : similar());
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
    show(pages.size > 0 ? [...pages.values()] : similar());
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
        : [
            ...docsTree.map((area) => (
              <ListBoxSection key={`docs-${area.label}`} id={`docs-${area.label}`} title={area.label}>
                {area.pages.map((page) => (
                  <Option key={toKey('page', page.href)} id={toKey('page', page.href)}>
                    {page.label}
                  </Option>
                ))}
              </ListBoxSection>
            )),
            <ListBoxSection key="pages" id="pages" title={SITE_AREA}>
              {SITE_PAGES.map((page) => (
                <Option key={toKey('page', page.href)} id={toKey('page', page.href)}>
                  {page.label}
                </Option>
              ))}
            </ListBoxSection>,
          ]}
    </QuickSearch>
  );
}
