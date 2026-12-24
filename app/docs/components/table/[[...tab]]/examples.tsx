/**
 * The Table on its docs page: the examples of the MDX. Rows come from render functions, sorting, selection, search
 * and paging need state, and icons are elements – client code. A table fills its example frame and scrolls inside
 * its own container when the frame is narrower, so the page never scrolls sideways. Every table, caption and control
 * takes or has its own name, so no two on the page are called the same.
 */
'use client';

import { useMemo, useState } from 'react';
import { Download, Mail, Plus, Trash2 } from 'lucide-react';
import { Badge, type BadgeTone } from '@med-o/ui/badge';
import { Button } from '@med-o/ui/button';
import { EmptyState } from '@med-o/ui/empty-state';
import { Menu, MenuButton, MenuItem, MenuSection, MenuTrigger } from '@med-o/ui/menu';
import { Pagination } from '@med-o/ui/pagination';
import { Skeleton } from '@med-o/ui/progress';
import { SearchField } from '@med-o/ui/search-field';
import { Cell, Column, Row, Table, TableBody, TableHeader, type TableProps } from '@med-o/ui/table';
import { StaticTable } from '@med-o/ui/static-table';

type Sort = NonNullable<TableProps['sortDescriptor']>;
type Keys = NonNullable<TableProps['selectedKeys']>;
type Status = 'Paid' | 'Open' | 'Overdue';
type Invoice = { id: string; customer: string; status: Status; date: string; amount: number };

const INVOICES: Invoice[] = [
  { id: 'INV-1042', customer: 'Northwind Labs', status: 'Paid', date: '2026-09-02', amount: 1240 },
  { id: 'INV-1043', customer: 'Blue Harbor', status: 'Open', date: '2026-09-11', amount: 860.5 },
  { id: 'INV-1044', customer: 'Kestrel & Co', status: 'Overdue', date: '2026-08-28', amount: 3120 },
  { id: 'INV-1045', customer: 'Atlas Studio', status: 'Paid', date: '2026-09-19', amount: 415 },
  { id: 'INV-1046', customer: 'Juniper Press', status: 'Open', date: '2026-09-24', amount: 2075.9 },
];

/** Three pages of five for the full table. */
const RECORDS: Invoice[] = [
  { id: 'INV-2042', customer: 'Lena Schmidt', status: 'Open', date: '2026-10-12', amount: 1890 },
  { id: 'INV-2041', customer: 'Paul Wagner', status: 'Paid', date: '2026-10-10', amount: 420.5 },
  { id: 'INV-2040', customer: 'Jonas Bauer', status: 'Overdue', date: '2026-10-09', amount: 2310 },
  { id: 'INV-2039', customer: 'Anna Keller', status: 'Paid', date: '2026-10-07', amount: 760 },
  { id: 'INV-2038', customer: 'Mia Becker', status: 'Open', date: '2026-10-06', amount: 1315.9 },
  { id: 'INV-2037', customer: 'Noah Weber', status: 'Paid', date: '2026-10-04', amount: 980 },
  { id: 'INV-2036', customer: 'Lena Schmidt', status: 'Paid', date: '2026-10-03', amount: 145 },
  { id: 'INV-2035', customer: 'Paul Wagner', status: 'Open', date: '2026-10-01', amount: 3040.5 },
  { id: 'INV-2034', customer: 'Jonas Bauer', status: 'Paid', date: '2026-09-30', amount: 560 },
  { id: 'INV-2033', customer: 'Anna Keller', status: 'Overdue', date: '2026-09-28', amount: 1725 },
  { id: 'INV-2032', customer: 'Mia Becker', status: 'Paid', date: '2026-09-27', amount: 890.5 },
  { id: 'INV-2031', customer: 'Noah Weber', status: 'Open', date: '2026-09-25', amount: 2480 },
];

const PAGE_SIZE = 5;
const TONE: Record<Status, BadgeTone> = { Paid: 'success', Open: 'info', Overdue: 'danger' };
/** A fixed locale and time zone, so the server and the browser print the same text. */
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

const compare = (a: string | number, b: string | number) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const [x, y] = [String(a), String(b)];
  return x < y ? -1 : x > y ? 1 : 0;
};

/** The sorting stays in the example, as it stays in the app: the Table only shows the order it is given. */
function useSorted(invoices: Invoice[]) {
  const [sort, setSort] = useState<Sort>({ column: 'date', direction: 'descending' });
  const sorted = useMemo(() => {
    const key = sort.column as keyof Invoice;
    const list = [...invoices].sort((a, b) => compare(a[key], b[key]));
    return sort.direction === 'descending' ? list.reverse() : list;
  }, [invoices, sort]);
  return { sort, setSort, sorted };
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge tone={TONE[status]} size="sm" dot>
      {status}
    </Badge>
  );
}

/** Five invoices with sortable columns; `label` names the table. With `selectable`, a checkbox column comes first. */
export function TableInvoices({
  label,
  density,
  striped,
  plain,
  selectable,
}: Pick<TableProps, 'density' | 'striped' | 'plain'> & { label: string; selectable?: boolean }) {
  const { sort, setSort, sorted } = useSorted(INVOICES);
  const [selected, setSelected] = useState<Keys>(new Set());
  return (
    <Table
      aria-label={label}
      density={density}
      striped={striped}
      plain={plain}
      sortDescriptor={sort}
      onSortChange={setSort}
      selectionMode={selectable ? 'multiple' : 'none'}
      selectedKeys={selected}
      onSelectionChange={setSelected}
    >
      <TableHeader>
        <Column id="id" isRowHeader allowsSorting>
          Invoice
        </Column>
        <Column id="customer" allowsSorting>
          Customer
        </Column>
        <Column id="status">Status</Column>
        <Column id="date" allowsSorting>
          Date
        </Column>
        <Column id="amount" allowsSorting align="end">
          Amount
        </Column>
      </TableHeader>
      <TableBody items={sorted}>
        {(invoice) => (
          <Row id={invoice.id}>
            <Cell wrap={false}>{invoice.id}</Cell>
            <Cell>{invoice.customer}</Cell>
            <Cell>
              <StatusBadge status={invoice.status} />
            </Cell>
            <Cell wrap={false}>{day.format(new Date(invoice.date))}</Cell>
            <Cell align="end">{money.format(invoice.amount)}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

/** The actions of one invoice, behind one trigger at the end of its row. */
function RowMenu({ id }: { id: string }) {
  return (
    <MenuTrigger>
      <MenuButton aria-label={`More actions for ${id}`} size="sm" />
      <Menu title={id}>
        <MenuItem id="send" icon={<Mail />}>
          Send reminder
        </MenuItem>
        <MenuItem id="download" icon={<Download />}>
          Download PDF
        </MenuItem>
        <MenuSection aria-label="Danger">
          <MenuItem id="delete" icon={<Trash2 />} variant="danger">
            Delete…
          </MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

/** Every part at once: toolbar with search and the main action, sortable header, rows with a menu, Pagination. */
export function TableAnatomy() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const { sort, setSort, sorted } = useSorted(RECORDS);
  const term = query.trim().toLowerCase();
  const found = sorted.filter((r) => !term || r.id.toLowerCase().includes(term) || r.customer.toLowerCase().includes(term));
  const rows = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <Table
      aria-label="All invoices"
      sortDescriptor={sort}
      onSortChange={(next) => {
        setSort(next);
        setPage(1);
      }}
      toolbar={
        <>
          <div style={{ inlineSize: 'var(--medo-size-width-md)' }}>
            <SearchField
              aria-label="Search all invoices"
              placeholder="Search invoices"
              size="sm"
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
            />
          </div>
          <span style={{ marginInlineStart: 'auto' }}>
            <Button size="sm" startIcon={<Plus />}>
              New invoice
            </Button>
          </span>
        </>
      }
      footer={
        found.length > PAGE_SIZE ? (
          <Pagination aria-label="Pages of all invoices" page={page} onChange={setPage} totalItems={found.length} pageSize={PAGE_SIZE} />
        ) : undefined
      }
    >
      <TableHeader>
        <Column id="id" isRowHeader allowsSorting>
          Invoice
        </Column>
        <Column id="customer" allowsSorting>
          Customer
        </Column>
        <Column id="status">Status</Column>
        <Column id="date" allowsSorting>
          Date
        </Column>
        <Column id="amount" allowsSorting align="end">
          Amount
        </Column>
        <Column id="actions">
          <span className="medo-visually-hidden">Actions</span>
        </Column>
      </TableHeader>
      <TableBody
        items={rows}
        renderEmptyState={() => (
          <EmptyState
            type="no-results"
            size="inline"
            title={`No invoices match “${query}”`}
            description="Check the spelling or search for a customer."
            action={{ label: 'Clear search', onPress: () => setQuery('') }}
          />
        )}
      >
        {(invoice) => (
          <Row id={invoice.id}>
            <Cell wrap={false}>{invoice.id}</Cell>
            <Cell>{invoice.customer}</Cell>
            <Cell>
              <StatusBadge status={invoice.status} />
            </Cell>
            <Cell wrap={false}>{day.format(new Date(invoice.date))}</Cell>
            <Cell align="end">{money.format(invoice.amount)}</Cell>
            <Cell>
              <RowMenu id={invoice.id} />
            </Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

/** Skeleton rows in the shape of the data. Each cell has a text value, and the table is marked as busy. */
export function TableLoading() {
  return (
    <Table aria-label="Invoices from October, loading" aria-busy="true">
      <TableHeader>
        <Column isRowHeader>Invoice</Column>
        <Column>Customer</Column>
        <Column align="end">Amount</Column>
      </TableHeader>
      <TableBody items={[{ id: 1 }, { id: 2 }, { id: 3 }]}>
        {(item) => (
          <Row id={item.id}>
            <Cell textValue="Loading">
              <span className="medo-visually-hidden">Loading</span>
              <Skeleton width="var(--medo-space-20)" />
            </Cell>
            <Cell textValue="Loading">
              <Skeleton width="var(--medo-size-width-2xs)" />
            </Cell>
            <Cell align="end" textValue="Loading">
              <Skeleton width="var(--medo-space-16)" />
            </Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

/** No rows after filtering: the header stays, an inline Empty State takes the place of the rows. */
export function TableEmpty() {
  return (
    <Table aria-label="Overdue invoices">
      <TableHeader>
        <Column isRowHeader>Invoice</Column>
        <Column>Customer</Column>
        <Column align="end">Amount</Column>
      </TableHeader>
      <TableBody
        renderEmptyState={() => (
          <EmptyState
            type="no-results"
            size="inline"
            title="No invoices match your filters"
            description="Remove some filters or change the date range."
            action={{ label: 'Clear filters' }}
          />
        )}
      >
        {[]}
      </TableBody>
    </Table>
  );
}

const PLANS = [
  { name: 'Free', projects: '3', price: 0 },
  { name: 'Pro', projects: 'Unlimited', price: 12 },
  { name: 'Team', projects: 'Unlimited, shared', price: 29 },
];

/** A native table for reading, with a visible caption and a row header per plan. */
export function TablePlans() {
  return (
    <StaticTable caption="Plans and prices">
      <thead>
        <tr>
          <th scope="col">Plan</th>
          <th scope="col">Projects</th>
          <th scope="col" className="medo-table__cell--number">
            Price per month
          </th>
        </tr>
      </thead>
      <tbody>
        {PLANS.map((plan) => (
          <tr key={plan.name}>
            <th scope="row">{plan.name}</th>
            <td>{plan.projects}</td>
            <td className="medo-table__cell--number">{money.format(plan.price)}</td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** The do and don't of the unit: once in the header, or repeated in every cell (`repeated`). */
export function TableUnits({ repeated }: { repeated?: boolean }) {
  return (
    <StaticTable caption={repeated ? 'Plans with the unit in every cell' : 'Plans with the unit in the header'} captionHidden>
      <thead>
        <tr>
          <th scope="col">Plan</th>
          <th scope="col" className="medo-table__cell--number">
            {repeated ? 'Price' : 'Price per month'}
          </th>
        </tr>
      </thead>
      <tbody>
        {PLANS.map((plan) => (
          <tr key={plan.name}>
            <th scope="row">{plan.name}</th>
            <td className="medo-table__cell--number">
              {money.format(plan.price)}
              {repeated && ' per month'}
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** A table in running text: no frame, no header fill, a line below each row, keys in code type. */
export function TableContent() {
  return (
    <StaticTable variant="content" caption="Payment terms" captionHidden>
      <thead>
        <tr>
          <th scope="col">Term</th>
          <th scope="col">Key</th>
          <th scope="col">Due</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Due on receipt</td>
          <td className="medo-table__cell--code">receipt</td>
          <td className="medo-text-secondary">The day the invoice is sent.</td>
        </tr>
        <tr>
          <td>Net 14</td>
          <td className="medo-table__cell--code">net-14</td>
          <td className="medo-text-secondary">14 days after the invoice date.</td>
        </tr>
        <tr>
          <td>Net 30</td>
          <td className="medo-table__cell--code">net-30</td>
          <td className="medo-text-secondary">30 days after the invoice date.</td>
        </tr>
      </tbody>
    </StaticTable>
  );
}

/** A small table with every part, as a picture for the anatomy and the measures. */
export function TableSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-3xl)' }}>
      <Table
        aria-label="Example table"
        sortDescriptor={{ column: 'id', direction: 'descending' }}
        onSortChange={() => undefined}
        toolbar={
          <>
            <div style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
              <SearchField aria-label="Example search" placeholder="Search invoices" size="sm" />
            </div>
            <span style={{ marginInlineStart: 'auto' }}>
              <Button size="sm">New invoice</Button>
            </span>
          </>
        }
        footer={<span className="medo-text-body-sm medo-text-secondary">2 invoices</span>}
      >
        <TableHeader>
          <Column id="id" isRowHeader allowsSorting>
            Invoice
          </Column>
          <Column id="status">Status</Column>
          <Column id="amount" align="end">
            Amount
          </Column>
          <Column id="actions">
            <span className="medo-visually-hidden">Actions</span>
          </Column>
        </TableHeader>
        <TableBody items={RECORDS.slice(0, 2)}>
          {(invoice) => (
            <Row id={invoice.id}>
              <Cell wrap={false}>{invoice.id}</Cell>
              <Cell>
                <StatusBadge status={invoice.status} />
              </Cell>
              <Cell align="end">{money.format(invoice.amount)}</Cell>
              <Cell>
                <RowMenu id={invoice.id} />
              </Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

/** The three columns of the small examples. */
function SmallHeader() {
  return (
    <TableHeader>
      <Column isRowHeader>Invoice</Column>
      <Column>Customer</Column>
      <Column align="end">Amount</Column>
    </TableHeader>
  );
}

/** The whole row opens the invoice. */
export function TableRowAction() {
  return (
    <Table aria-label="Invoices to open" onRowAction={() => undefined}>
      <SmallHeader />
      <TableBody items={INVOICES.slice(0, 3)}>
        {(invoice) => (
          <Row id={invoice.id}>
            <Cell wrap={false}>{invoice.id}</Cell>
            <Cell>{invoice.customer}</Cell>
            <Cell align="end">{money.format(invoice.amount)}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

/** The rows could not load: the header stays, and an inline Empty State offers another try. */
export function TableError() {
  return (
    <Table aria-label="Invoices, not loaded">
      <SmallHeader />
      <TableBody
        renderEmptyState={() => (
          <EmptyState
            type="error"
            size="inline"
            title="Couldn’t load invoices"
            description="Check your connection. Your invoices are safe."
            action={{ label: 'Load invoices again' }}
          />
        )}
      >
        {[]}
      </TableBody>
    </Table>
  );
}

/** One row, for the states. */
export function TableState({ isSelected, isDisabled }: { isSelected?: boolean; isDisabled?: boolean }) {
  return (
    <div style={{ inlineSize: '100%' }}>
      <Table
        aria-label="State example"
        onRowAction={() => undefined}
        selectionMode={isSelected ? 'multiple' : 'none'}
        defaultSelectedKeys={isSelected ? ['1'] : []}
        disabledKeys={isDisabled ? ['1'] : []}
      >
        <TableHeader>
          <Column isRowHeader>Invoice</Column>
        </TableHeader>
        <TableBody>
          <Row id="1">
            <Cell wrap={false}>INV-1042</Cell>
          </Row>
        </TableBody>
      </Table>
    </div>
  );
}
