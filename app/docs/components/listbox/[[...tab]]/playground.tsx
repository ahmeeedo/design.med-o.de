/**
 * The Listbox on its docs page: the Playground stage. A list needs options and a surface around it, and the options
 * take icons as elements, so the composition lives here on the client. The Playground passes the control values by
 * name (`size`, `selectionMode`). The list keeps its own selection: you change it by pressing an option.
 */
'use client';

import { Building2, User, Users } from 'lucide-react';
import { ListBox, Option, type ListBoxSize } from '@med-o/ui/list-box';
import { ListPanel } from './examples';

/**
 * Who a task is assigned to: two people, a team with a description and an agency that is not available. The list
 * starts again when the selection mode changes, so a single list never shows two checks.
 */
export function ListBoxPlayground({ size = 'md', selectionMode = 'single' }: { size?: ListBoxSize; selectionMode?: 'single' | 'multiple' }) {
  return (
    <ListPanel>
      <ListBox key={selectionMode} aria-label="Assignee" size={size} selectionMode={selectionMode} defaultSelectedKeys={['anna']}>
        <Option id="anna" icon={<User />}>
          Anna Weber
        </Option>
        <Option id="ben" icon={<User />}>
          Ben Lorenz
        </Option>
        <Option id="team" icon={<Users />} description="Everyone in the design team">
          Design team
        </Option>
        <Option id="extern" icon={<Building2 />} isDisabled>
          External agency
        </Option>
      </ListBox>
    </ListPanel>
  );
}
