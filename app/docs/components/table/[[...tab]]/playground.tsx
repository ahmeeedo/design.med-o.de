/**
 * The Table on its docs page: the Playground stage. A table needs columns and rows, and the rows come from a render
 * function, so the composition lives on the client (examples.tsx). The Playground passes the control values by name
 * (`density`, `striped`, `plain`); the sort order stays inside the table.
 */
'use client';

import { TableInvoices } from './examples';

/** Five invoices with sortable columns. The table fills the stage and scrolls inside its frame when it is narrower. */
export function TablePlayground({ density, striped, plain }: { density?: 'standard' | 'compact'; striped?: boolean; plain?: boolean }) {
  return <TableInvoices label="Invoices from September" density={density} striped={striped} plain={plain} />;
}
