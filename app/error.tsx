/** A page that broke while it was shown: the header stays, and the rest says so (components/load-failure.tsx). */
'use client';

import { LoadFailure } from '../components/load-failure';

export default function PageError({ error }: { error: Error }) {
  return <LoadFailure error={error} />;
}
