/**
 * The Link on its docs page: the Playground stage. A link needs a target and a text that names it, and an inline link
 * needs the sentence it sits in, so the stage renders both cases. The Playground passes the control values by name
 * (`variant`, `size`, `arrow`); size and arrow only apply to a standalone link.
 */
'use client';

import { Link } from '@med-o/ui/link';

interface Values {
  variant?: 'inline' | 'standalone';
  size?: 'sm' | 'md';
  arrow?: boolean;
}

/** A link to the projects of a workspace: on its own line, or inside a sentence about the plan. */
export function LinkPlayground({ variant = 'standalone', size = 'md', arrow = false }: Values) {
  if (variant === 'inline') {
    return (
      <p className="medo-text-body-md">
        Your trial ends in 14 days. Compare the <Link href="#">plans and prices</Link> before it does.
      </p>
    );
  }
  return (
    <Link variant="standalone" size={size} arrow={arrow} href="#">
      View all projects
    </Link>
  );
}
