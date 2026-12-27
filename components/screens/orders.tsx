/**
 * The screen Orders: records to search, filter, sort, select and open. From 640 px they are a table, below it cards with
 * the filters in a sheet. Both share one state, so nothing is lost when a phone is turned.
 */
'use client';

import { useState } from 'react';
import { DialogTrigger, type Selection, type SortDescriptor } from 'react-aria-components';
import { Download, SlidersHorizontal } from 'lucide-react';
import { MOBILE_QUERY, useMediaQuery } from '@med-o/ui';
import { Badge, type BadgeTone } from '@med-o/ui/badge';
import { BottomSheet } from '@med-o/ui/bottom-sheet';
import { BulkActionBar } from '@med-o/ui/bulk-action-bar';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Drawer } from '@med-o/ui/drawer';
import { EmptyState } from '@med-o/ui/empty-state';
import { Stack } from '@med-o/ui/layout';
import { DescriptionItem, DescriptionList } from '@med-o/ui/list';
import { Option } from '@med-o/ui/list-box';
import { ListCard, ListView } from '@med-o/ui/list-view';
import { Pagination } from '@med-o/ui/pagination';
import { SearchField } from '@med-o/ui/search-field';
import { Select } from '@med-o/ui/select';
import { Cell, Column, Row, Table, TableBody, TableHeader } from '@med-o/ui/table';
import { Tag, TagGroup } from '@med-o/ui/tag';
import { toast } from '@med-o/ui/toast';
import { AppFrame } from './app-frame';

interface Order {
  id: string;
  date: string;
  product: string;
  status: string;
  total: number;
}

const TONES: Record<string, BadgeTone> = { Processing: 'info', Shipped: 'brand', Delivered: 'success', Returned: 'neutral' };
const STATUSES = Object.keys(TONES);
const PRODUCTS = ['Desk lamp', 'Office chair', 'Monitor arm', 'Notebook', 'Headset', 'Keyboard', 'Cable tray'];
const PAGE_SIZE = 6;

/** Sample data. In your app it comes from the server. */
const ORDERS: Order[] = Array.from({ length: 19 }, (_, index) => ({
  id: String(1042 - index * 3),
  date: new Date(Date.UTC(2026, 10, 24 - index * 9)).toISOString(),
  product: PRODUCTS[(index * 3) % PRODUCTS.length],
  status: index < 2 ? STATUSES[index] : STATUSES[index % 6 === 0 ? 3 : 2],
  total: 18.4 + ((index * 137) % 480),
}));

const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const ordersText = (count: number) => (count === 1 ? '1 order' : `${count} orders`);

const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={TONES[status]} size="sm" dot>
    {status}
  </Badge>
);

export function OrdersScreen() {
  const isPhone = useMediaQuery(MOBILE_QUERY);
  const [term, setTerm] = useState('');
  const [filters, setFilters] = useState<{ status?: string; year?: string }>({});
  const [sort, setSort] = useState<SortDescriptor>({ column: 'date', direction: 'descending' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Selection>(new Set());
  const [open, setOpen] = useState<Order>();
  const [isOpen, setIsOpen] = useState(false);

  const orders = ORDERS.filter(
    (order) =>
      `${order.id} ${order.product}`.toLowerCase().includes(term.trim().toLowerCase()) &&
      (!filters.status || order.status === filters.status) &&
      (!filters.year || order.date.startsWith(filters.year)),
  ).sort((a, b) => {
    const column = sort.column as keyof Order;
    const order = a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0;
    return sort.direction === 'ascending' ? order : -order;
  });
  const shown = orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const active = Object.entries(filters).filter(([, value]) => value) as [string, string][];
  const count = selected === 'all' ? orders.length : selected.size;

  // Whatever narrows the list leads back to its first page.
  const search = (value: string) => {
    setTerm(value);
    setPage(1);
  };
  const filter = (next: typeof filters) => {
    setFilters(next);
    setPage(1);
  };
  const clear = () => {
    search('');
    filter({});
  };
  const show = (id: unknown) => {
    setOpen(ORDERS.find((order) => order.id === id));
    setIsOpen(true);
  };

  const select = (name: 'status' | 'year', label: string, options: string[]) => (
    <Select
      label={isPhone ? label : undefined}
      aria-label={isPhone ? undefined : label}
      placeholder={`Any ${label.toLowerCase()}`}
      size={isPhone ? 'lg' : 'sm'}
      clearable
      value={filters[name] ?? null}
      onChange={(value) => filter({ ...filters, [name]: value ? String(value) : undefined })}
    >
      {options.map((option) => (
        <Option key={option} id={option}>
          {option}
        </Option>
      ))}
    </Select>
  );
  const statusSelect = select('status', 'Status', STATUSES);
  const yearSelect = select('year', 'Year', ['2026', '2025']);
  const searchField = <SearchField aria-label="Search orders" placeholder="Number or product" size={isPhone ? 'lg' : 'sm'} value={term} onChange={search} />;

  const nothing = (
    <EmptyState
      type="no-results"
      size="inline"
      title="No orders match your search"
      description="Try another word, or remove a filter."
      action={{ label: 'Show all orders', onPress: clear }}
    />
  );
  const pages = orders.length > PAGE_SIZE && (
    <Pagination
      aria-label="Pages of orders"
      variant={isPhone ? 'compact' : 'auto'}
      page={page}
      onChange={setPage}
      totalItems={orders.length}
      pageSize={PAGE_SIZE}
    />
  );

  return (
    <AppFrame title="Orders">
      <Stack>
        {isPhone && searchField}
        <Stack direction="horizontal" align="center" justify={isPhone ? 'between' : 'start'} wrap>
          <p role="status" className="medo-text-label-md">
            {ordersText(orders.length)}
          </p>
          {isPhone && (
            <DialogTrigger>
              <Button variant="secondary" size="sm" startIcon={<SlidersHorizontal />}>
                {active.length ? `Filters (${active.length})` : 'Filters'}
              </Button>
              <BottomSheet title="Filters" footer={(close) => <Button onPress={close}>{`Show ${ordersText(orders.length)}`}</Button>}>
                <Stack gap="fields" style={{ padding: 'var(--medo-space-4)' }}>
                  {statusSelect}
                  {yearSelect}
                </Stack>
              </BottomSheet>
            </DialogTrigger>
          )}
          {active.length > 0 && (
            <Stack direction="horizontal" align="center" wrap>
              <TagGroup aria-label="Active filters" onRemove={(names) => filter(Object.fromEntries(active.filter(([name]) => !names.has(name))))}>
                {active.map(([name, value]) => (
                  <Tag key={name} id={name}>
                    {value}
                  </Tag>
                ))}
              </TagGroup>
              <Button variant="text" size="sm" onPress={() => filter({})}>
                Clear all
              </Button>
            </Stack>
          )}
        </Stack>

        {isPhone ? (
          <>
            <ListView aria-label="Orders" variant="cards" items={shown} emptyState={nothing} onAction={show}>
              {(order) => (
                <ListCard
                  id={order.id}
                  title={`Order ${order.id}`}
                  amount={money.format(order.total)}
                  description={order.product}
                  meta={day.format(new Date(order.date))}
                  status={<StatusBadge status={order.status} />}
                />
              )}
            </ListView>
            {pages}
          </>
        ) : (
          <Table
            aria-label="Orders"
            selectionMode="multiple"
            selectedKeys={selected}
            onSelectionChange={setSelected}
            sortDescriptor={sort}
            onSortChange={setSort}
            onRowAction={show}
            toolbar={
              <>
                {searchField}
                {statusSelect}
                {yearSelect}
              </>
            }
            footer={pages || undefined}
          >
            <TableHeader>
              <Column id="id" isRowHeader allowsSorting>
                Order
              </Column>
              <Column id="date" allowsSorting>
                Date
              </Column>
              <Column id="product" allowsSorting>
                Product
              </Column>
              <Column id="status">Status</Column>
              <Column id="total" allowsSorting align="end">
                Total
              </Column>
            </TableHeader>
            <TableBody items={shown} renderEmptyState={() => nothing}>
              {(order) => (
                <Row id={order.id}>
                  <Cell>{order.id}</Cell>
                  <Cell wrap={false}>{day.format(new Date(order.date))}</Cell>
                  <Cell>{order.product}</Cell>
                  <Cell>
                    <StatusBadge status={order.status} />
                  </Cell>
                  <Cell align="end">{money.format(order.total)}</Cell>
                </Row>
              )}
            </TableBody>
          </Table>
        )}
      </Stack>

      <BulkActionBar
        count={count}
        onClear={() => setSelected(new Set())}
        actions={[
          {
            label: 'Download invoices',
            icon: <Download />,
            onAction: () => {
              toast(count === 1 ? '1 invoice downloaded' : `${count} invoices downloaded`);
              setSelected(new Set());
            },
          },
        ]}
      />

      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={`Order ${open?.id}`}
        footer={(close) => (
          <ButtonGroup context="footer">
            <Button variant="secondary" startIcon={<Download />} onPress={() => void toast('1 invoice downloaded')}>
              Invoice
            </Button>
            <Button onPress={close}>Done</Button>
          </ButtonGroup>
        )}
      >
        {open && (
          <DescriptionList>
            <DescriptionItem term="Status">
              <StatusBadge status={open.status} />
            </DescriptionItem>
            <DescriptionItem term="Date">{day.format(new Date(open.date))}</DescriptionItem>
            <DescriptionItem term="Product">{open.product}</DescriptionItem>
            <DescriptionItem term="Total">{money.format(open.total)}</DescriptionItem>
            <DescriptionItem term="Sent to">Anna Berger, Hafenstr. 4, 20457 Hamburg</DescriptionItem>
          </DescriptionList>
        )}
      </Drawer>
    </AppFrame>
  );
}
