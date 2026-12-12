/**
 * The Pagination on its docs page: the Playground stage. A Pagination needs a total to have pages at all, and
 * “Rows per page” needs a handler, so the composition lives here on the client. The Playground passes the control
 * values by name (`variant`, `size`, `onPageSizeChange`); the page and the page size are state of the stage, so the
 * pages and the Select work.
 */
'use client';

import { useState } from 'react';
import { Pagination, type PaginationProps } from '@med-o/ui/pagination';

interface Values {
  variant?: PaginationProps['variant'];
  size?: PaginationProps['size'];
  onPageSizeChange?: 'none' | 'shown';
}

/**
 * 380 invoices, opened on page 5. The full form is as wide as the stage: summary at the start, pages at the end.
 * Compact fills what it is in, so it gets the width of a narrow panel.
 */
export function PaginationPlayground({ variant, size, onPageSizeChange }: Values) {
  const [page, setPage] = useState(5);
  const [pageSize, setPageSize] = useState(20);
  return (
    <div style={variant === 'compact' ? { flexBasis: 'var(--medo-size-width-xl)' } : { flex: 'auto', overflowX: 'auto' }}>
      <Pagination
        page={page}
        onChange={setPage}
        totalItems={380}
        pageSize={pageSize}
        variant={variant}
        size={size}
        onPageSizeChange={
          onPageSizeChange === 'shown'
            ? (next) => {
                setPageSize(next);
                // A new page size starts at page 1.
                setPage(1);
              }
            : undefined
        }
      />
    </div>
  );
}
