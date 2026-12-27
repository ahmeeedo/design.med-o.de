/**
 * The live example of the pattern Filter a list: orders with two filters that apply at once, the number of matches, one
 * tag per active filter and a way back when nothing matches.
 */
'use client';

import { useState } from 'react';
import { Badge, type BadgeTone } from '@med-o/ui/badge';
import { Button } from '@med-o/ui/button';
import { EmptyState } from '@med-o/ui/empty-state';
import { Stack } from '@med-o/ui/layout';
import { Option } from '@med-o/ui/list-box';
import { ListRow, ListView } from '@med-o/ui/list-view';
import { Select } from '@med-o/ui/select';
import { Tag, TagGroup } from '@med-o/ui/tag';

const ORDERS = [
  { id: '1042', status: 'Shipped', year: '2026', text: 'Nov 3, 2026', total: '€84.90' },
  { id: '1038', status: 'Delivered', year: '2026', text: 'Oct 28, 2026', total: '€29.00' },
  { id: '1031', status: 'Returned', year: '2026', text: 'Sep 12, 2026', total: '€112.50' },
  { id: '0987', status: 'Delivered', year: '2025', text: 'Dec 2, 2025', total: '€59.00' },
  { id: '0954', status: 'Delivered', year: '2025', text: 'Aug 19, 2025', total: '€18.40' },
];

const TONES: Record<string, BadgeTone> = { Shipped: 'info', Delivered: 'success', Returned: 'neutral' };

const NAMES = { status: 'Status', year: 'Year' };

type Filter = keyof typeof NAMES;

export function OrderFilter() {
  const [filters, setFilters] = useState<Partial<Record<Filter, string>>>({});
  const active = (Object.keys(NAMES) as Filter[]).filter((name) => filters[name]);
  const orders = ORDERS.filter((order) => active.every((name) => order[name] === filters[name]));

  const set = (name: Filter, value?: string) => setFilters((all) => ({ ...all, [name]: value }));
  const select = (name: Filter, options: string[]) => (
    <Select label={NAMES[name]} placeholder="All" clearable value={filters[name] ?? null} onChange={(value) => set(name, value ? String(value) : undefined)}>
      {options.map((option) => (
        <Option key={option} id={option}>
          {option}
        </Option>
      ))}
    </Select>
  );

  return (
    <Stack gap="content" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-5xl)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--medo-layout-gap-inline)' }}>
        {select('status', ['Shipped', 'Delivered', 'Returned'])}
        {select('year', ['2026', '2025'])}
      </div>
      <Stack direction="horizontal" align="center" wrap>
        <p role="status" className="medo-text-label-md">
          {orders.length === 1 ? '1 order' : `${orders.length} orders`}
        </p>
        {active.length > 0 && (
          <>
            <TagGroup aria-label="Active filters" onRemove={(names) => names.forEach((name) => set(name as Filter))}>
              {active.map((name) => (
                <Tag key={name} id={name}>
                  {`${NAMES[name]}: ${filters[name]}`}
                </Tag>
              ))}
            </TagGroup>
            <Button variant="text" size="sm" onPress={() => setFilters({})}>
              Clear all
            </Button>
          </>
        )}
      </Stack>
      <ListView
        aria-label="Orders"
        variant="card"
        items={orders}
        emptyState={
          <EmptyState
            type="no-results"
            size="inline"
            title="No orders match your filters"
            description="Change a filter, or start over."
            action={{ label: 'Clear filters', onPress: () => setFilters({}) }}
          />
        }
      >
        {(order) => (
          <ListRow
            id={order.id}
            title={`Order ${order.id}`}
            description={`${order.text}, ${order.total}`}
            trailing={
              <Badge tone={TONES[order.status]} size="sm">
                {order.status}
              </Badge>
            }
          />
        )}
      </ListView>
    </Stack>
  );
}
