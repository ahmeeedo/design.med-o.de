/**
 * The examples of the Pagination page. PaginationExample takes plain props from MDX; the examples with a function
 * prop (rows per page, links, a compact text of their own) live here on the client. Every example takes its own
 * label, because a navigation region has a name that is unique on the page.
 */
'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { IconButton } from '@med-o/ui/icon-button';
import { Button } from '@med-o/ui/button';
import { Pagination, type PaginationProps } from '@med-o/ui/pagination';

type ExampleProps = Pick<PaginationProps, 'variant' | 'size' | 'defaultPage' | 'totalPages' | 'totalItems' | 'pageSize'> & {
  /** The name of the navigation region. */
  label: string;
  /** As wide as the frame: summary at the start, pages at the end. */
  fill?: boolean;
};

/**
 * One Pagination that keeps its own page. Compact gets the width of a narrow panel, because it fills what it is in;
 * `fill` gives the full form the width of the frame.
 */
export function PaginationExample({ label, fill, ...props }: ExampleProps) {
  const pagination = <Pagination aria-label={label} {...props} />;
  if (props.variant === 'compact') return <div style={{ flexBasis: 'var(--medo-size-width-xl)' }}>{pagination}</div>;
  return fill ? <div style={{ flex: 'auto' }}>{pagination}</div> : pagination;
}

/** Summary, “Rows per page” and pages for 87 invoices. A new page size starts at page 1. */
export function PaginationRows({ label }: { label: string }) {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(10);
  return (
    <div style={{ flex: 'auto' }}>
      <Pagination
        aria-label={label}
        page={page}
        onChange={setPage}
        totalItems={87}
        pageSize={pageSize}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
      />
    </div>
  );
}

/** Every page is a real link. The links point to anchors, so the example stays on this page. */
export function PaginationLinks({ label }: { label: string }) {
  return (
    <div style={{ flex: 'auto' }}>
      <Pagination aria-label={label} totalItems={380} defaultPage={5} getPageHref={(page) => `#results-page-${page}`} />
    </div>
  );
}

/** The don’t of the compact label: two numbers without words. */
export function PaginationShortLabel({ label }: { label: string }) {
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-xl)' }}>
      <Pagination aria-label={label} variant="compact" defaultPage={5} totalPages={19} compactLabel={(page, total) => `${page} / ${total}`} />
    </div>
  );
}

/** The full form at every width, as a picture for the anatomy and the measures. */
export function PaginationSpec({ rows }: { rows?: boolean }) {
  return (
    <div style={{ inlineSize: rows ? 'var(--medo-size-width-4xl)' : 'max-content' }}>
      <Pagination
        aria-label={rows ? 'Pages with every part' : 'Pages'}
        variant="full"
        defaultPage={5}
        {...(rows ? { totalItems: 380, pageSize: 20, onPageSizeChange: () => {} } : { totalPages: 19 })}
      />
    </div>
  );
}

/** One page item or the arrow, for the states. */
export function PaginationState({ isCurrent, arrow }: { isCurrent?: boolean; arrow?: boolean }) {
  if (arrow) return <IconButton variant="ghost" icon={<ChevronRight />} aria-label="Next page" tooltip={false} isDisabled />;
  return (
    <Button variant="ghost" className="medo-page-item" aria-current={isCurrent ? 'page' : undefined}>
      5
    </Button>
  );
}
