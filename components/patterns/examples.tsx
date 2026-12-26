/**
 * The live examples of the pattern pages, one per page. All pattern pages share one route, so each example is a module
 * of its own (next/dynamic): a page loads its example and not those of the others. They are in the static HTML.
 * An example that is new here gets its place in the MDX map (components/mdx/patterns.tsx).
 */
'use client';

import dynamic from 'next/dynamic';

export const DeleteFiles = dynamic(() => import('./delete').then((m) => m.DeleteFiles));
