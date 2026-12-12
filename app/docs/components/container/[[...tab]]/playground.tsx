/**
 * The Container on its docs page: the Playground stage and the examples of the MDX. A container shows its size only
 * on a page that is wider than the size, and no frame on a docs page is 1280 px wide. So the examples draw a page of
 * 1536 px (`breakpoint-2xl`) with the real Container on it and scale that page to the width of their frame: sizes and
 * alignment keep their proportions at any width. The scale is measured, so the compositions live here on the client.
 * The Playground passes the control values by name (`size`, `align`).
 */
'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Card } from '@med-o/ui/card';
import { Container, Grid, Stack } from '@med-o/ui/layout';

type Size = 'prose' | 'md' | 'lg' | 'xl' | 'full';
type Align = 'center' | 'start';

const SIZES: readonly Size[] = ['prose', 'md', 'lg', 'xl', 'full'];

/** What a size limits the content to. */
const MEASURE: Record<Size, string> = {
  prose: 'at most 680 px wide',
  md: 'at most 768 px wide',
  lg: 'at most 1024 px wide',
  xl: 'at most 1280 px wide',
  full: 'as wide as the page, less the page margin',
};

const PLACE: Record<Align, string> = { center: 'in the middle of the page', start: 'at the start of the page' };

/** The width of the page model in words; the model takes it from `breakpoint-2xl`. */
const MODEL = 'a page 1536 px wide';

/** The scale of the page model, set on the page and read by everything on it. */
const SCALE = '--docs-page-scale';

/** A length that keeps its size on screen: divided by the scale of the page model it sits on. */
const onScreen = (length: string) => `calc(${length} / var(${SCALE}))`;

/** Heights of the page model on screen. */
const HEIGHT = { sm: 'var(--medo-size-width-2xs)', md: 'var(--medo-size-width-xs)', lg: 'var(--medo-size-width-md)' } as const;

const EDGE = 'var(--medo-border-width-thin) solid var(--medo-color-border-default)';

const VIEW: CSSProperties = {
  flex: 'auto',
  overflow: 'hidden',
  border: EDGE,
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-surface-default)',
};

const AREA: CSSProperties = {
  flex: 'auto',
  border: `${onScreen('var(--medo-border-width-thin)')} solid var(--medo-color-border-brand)`,
  borderRadius: onScreen('var(--medo-radius-sm)'),
  background: 'var(--medo-color-surface-brand-muted)',
};

const SPACE = onScreen('var(--medo-space-4)');

/**
 * A page of 1536 px, scaled to the width of its frame. The frame has a fixed height, so nothing moves when the scale
 * is known; until then the page is hidden. `label` describes the picture for screen readers.
 */
function PageModel({
  label,
  height = 'sm',
  direction = 'vertical',
  children,
}: {
  label: string;
  height?: keyof typeof HEIGHT;
  direction?: 'vertical' | 'horizontal';
  children: ReactNode;
}) {
  const view = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>();

  useEffect(() => {
    const viewElement = view.current;
    const pageElement = page.current;
    if (!viewElement || !pageElement) return;
    const observer = new ResizeObserver(() => setScale(viewElement.clientWidth / pageElement.offsetWidth));
    observer.observe(viewElement);
    return () => observer.disconnect();
  }, []);

  const flow: CSSProperties = direction === 'vertical' ? { gap: onScreen('var(--medo-space-3)'), paddingBlock: SPACE } : { gap: 'var(--medo-space-0)' };
  const fit: CSSProperties = scale
    ? { ...({ [SCALE]: scale } as CSSProperties), ...flow, transform: `scale(var(${SCALE}))`, blockSize: `calc(100% / var(${SCALE}))` }
    : { visibility: 'hidden' };

  return (
    <div ref={view} role="img" aria-label={label} style={{ ...VIEW, blockSize: HEIGHT[height] }}>
      <div
        ref={page}
        className={direction === 'horizontal' ? 'medo-stack medo-stack--horizontal' : 'medo-stack'}
        style={{ inlineSize: 'var(--medo-breakpoint-2xl)', transformOrigin: 'top left', ...fit }}
      >
        {children}
      </div>
    </div>
  );
}

/** A container on the page model. The tinted box is its content area and fills the height it gets. */
function Area({ size, align, style }: { size?: Size; align?: Align; style?: CSSProperties }) {
  return (
    <Container size={size} align={align} style={{ display: 'flex', flex: 'auto', ...style }}>
      <div style={AREA} />
    </Container>
  );
}

/** A page model with a line of text below it that says what it shows. */
function Model({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <Stack gap="inline" style={{ flex: 'auto' }}>
      {children}
      <p className="medo-text-body-sm medo-text-secondary">{caption}</p>
    </Stack>
  );
}

/** One container on the page model. The line below names the size and its limit. */
export function ContainerPlayground({ size = 'xl', align = 'center' }: { size?: Size; align?: Align }) {
  return (
    <Model caption={`Content area: ${MEASURE[size]}. The page is 1536 px wide, shown smaller.`}>
      <PageModel height="md" label={`A container of size ${size} ${PLACE[align]}, on ${MODEL}.`}>
        <Area size={size} align={align} />
      </PageModel>
    </Model>
  );
}

/** The typical case in its real size: the content area of a page, with a title and cards that share its edges. */
export function ContainerAnatomy() {
  return (
    <div style={{ ...VIEW, paddingBlock: 'var(--medo-layout-margin)' }}>
      <Container>
        <Stack gap="items">
          <Stack gap="inline">
            <p className="medo-text-heading-md">Projects</p>
            <p className="medo-text-body-md medo-text-secondary">Everything your team is working on.</p>
          </Stack>
          <Grid>
            {['Roadmap 2027', 'Design review', 'Q4 budget'].map((title) => (
              <Card key={title} title={title} headingLevel={4} subtitle="Updated today" density="compact">
                Shared with 4 people.
              </Card>
            ))}
          </Grid>
        </Stack>
      </Container>
    </div>
  );
}

/** The five sizes below each other on one page. */
export function ContainerSizes() {
  return (
    <Model caption="From top to bottom: prose, md, lg, xl and full. The page is 1536 px wide, shown smaller.">
      <PageModel height="lg" label={`Five containers below each other on ${MODEL}: prose, md, lg, xl and full. Each one is wider than the one above it.`}>
        {SIZES.map((size) => (
          <Area key={size} size={size} />
        ))}
      </PageModel>
    </Model>
  );
}

/** The same size in the middle of the page and at its start. */
export function ContainerAlignment() {
  return (
    <Model caption="Top: center, the default. Bottom: start. Both are prose, on a page 1536 px wide.">
      <PageModel label={`Two containers of size prose on ${MODEL}: the upper one in the middle, the lower one at the start of the page.`}>
        <Area size="prose" />
        <Area size="prose" align="start" />
      </PageModel>
    </Model>
  );
}

/** The default size as the content area of a page. */
export function ContainerPage() {
  return (
    <PageModel label={`A container of size xl in the middle of ${MODEL}. It leaves space on both sides.`}>
      <Area />
    </PageModel>
  );
}

/** Running text: the narrowest size. */
export function ContainerProse() {
  return (
    <PageModel label={`A container of size prose in the middle of ${MODEL}. It takes less than half of the width.`}>
      <Area size="prose" />
    </PageModel>
  );
}

/** No width limit: the content area ends at the page margin. */
export function ContainerFull() {
  return (
    <PageModel label={`A container of size full on ${MODEL}. It reaches from one page margin to the other.`}>
      <Area size="full" />
    </PageModel>
  );
}

/** A page with a sidebar: the container starts next to it and leaves the free space at the end. */
export function ContainerSidebar() {
  return (
    <PageModel direction="horizontal" label={`A sidebar and a container of size lg on ${MODEL}. The container starts next to the sidebar.`}>
      <div style={{ flex: 'none', inlineSize: 'var(--medo-size-width-md)', borderInlineEnd: `${onScreen('var(--medo-border-width-thin)')} solid var(--medo-color-border-default)`, background: 'var(--medo-color-surface-subtle)' }} />
      <Area size="lg" align="start" style={{ paddingBlock: SPACE }} />
    </PageModel>
  );
}
