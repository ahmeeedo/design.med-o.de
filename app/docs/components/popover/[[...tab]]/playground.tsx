/**
 * The Popover on its docs page: the Playground stage. A popover needs a trigger and content, and its footer is an
 * object, so the composition lives here on the client. The Playground passes the control values by name (`size`,
 * `placement`, `primaryAction`, `overlay`). The popover opens from its trigger only, never on page load.
 */
'use client';

import { useState } from 'react';
import { ChevronDown, Filter } from 'lucide-react';
import { Button } from '@med-o/ui/button';
import { Checkbox, CheckboxGroup } from '@med-o/ui/checkbox';
import { Popover, PopoverTrigger, type PopoverProps } from '@med-o/ui/popover';

/**
 * The status filter of an invoice list. The selection lives here, because the content of a popover is new on every
 * opening. With the main action “Apply” the popover gets its footer.
 */
export function PopoverPlayground({
  size,
  placement,
  primaryAction,
  overlay,
}: {
  size?: PopoverProps['size'];
  placement?: PopoverProps['placement'];
  primaryAction?: 'none' | 'Apply';
  overlay?: PopoverProps['overlay'];
}) {
  const [status, setStatus] = useState(['open', 'overdue']);
  return (
    <PopoverTrigger>
      <Button variant="secondary" startIcon={<Filter />} endIcon={<ChevronDown />}>
        Filter
      </Button>
      <Popover
        title="Filter"
        size={size}
        placement={placement}
        overlay={overlay}
        primaryAction={primaryAction === 'Apply' ? { label: 'Apply' } : undefined}
      >
        <CheckboxGroup label="Status" value={status} onChange={setStatus}>
          <Checkbox value="open">Open</Checkbox>
          <Checkbox value="overdue">Overdue</Checkbox>
          <Checkbox value="paid">Paid</Checkbox>
        </CheckboxGroup>
      </Popover>
    </PopoverTrigger>
  );
}
